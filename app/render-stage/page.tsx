'use client';

import React, { useEffect, useRef } from 'react';
import { DioramaController } from '../../packages/three-diorama/src/DioramaController';

declare global {
  interface Window {
    __dioramaReady?: boolean;
    __renderFrameAt?: (timeSeconds: number, jpegQuality?: number) => Promise<string>;
  }
}

export default function RenderStagePage() {
  const mountRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const el = mountRef.current;
    if (!el) return;

    const params = new URLSearchParams(window.location.search);
    const enableDof = params.get('dof') === '1';
    const rawW = Number(params.get('w') ?? '1280');
    const rawH = Number(params.get('h') ?? '720');
    const width = Number.isFinite(rawW) && rawW >= 320 && rawW <= 1920 ? Math.round(rawW) : 1280;
    const height = Number.isFinite(rawH) && rawH >= 180 && rawH <= 1080 ? Math.round(rawH) : 720;
    const shadowParam = params.get('shadows');
    const shadowMode =
      shadowParam === 'off' || shadowParam === 'basic512' || shadowParam === 'pcf512' || shadowParam === 'pcf1024'
        ? shadowParam
        : 'basic512';
    const disableEnv = params.get('env') === '0';
    const useAa = params.get('aa') === '1';

    let cancelled = false;
    const controller = new DioramaController({
      container: el,
      width,
      height,
      enablePostProcessing: enableDof,
      forceShadows: shadowMode !== 'off',
      antialias: useAa,
      maxAnisotropy: 1,
      shadowMode,
      disableEnvMapOnSoftwareGl: disableEnv,
    });

    window.__renderFrameAt = async (timeSeconds: number, jpegQuality = 0.92) => {
      controller.renderFrame(timeSeconds);
      return controller.captureDataUrl('image/jpeg', jpegQuality);
    };

    document.fonts.ready
      .catch(() => undefined)
      .finally(() => {
        if (!cancelled) {
          window.__dioramaReady = true;
        }
      });

    return () => {
      cancelled = true;
      window.__dioramaReady = false;
      delete window.__renderFrameAt;
      controller.dispose();
    };
  }, []);

  return (
    <main className="m-0 p-0 w-screen h-screen overflow-hidden bg-black">
      <div ref={mountRef} className="w-full h-full" data-testid="render-stage-canvas" />
    </main>
  );
}
