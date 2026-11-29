'use client';

import React, { useEffect, useRef, useState } from 'react';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { ChevronDown, ChevronUp, Compass, Eye, Pause, Play, RotateCcw, SunMedium } from 'lucide-react';
import { DioramaController } from '../../packages/three-diorama/src/DioramaController';
import {
  FIVE_MINUTE_SHOT_WINDOWS,
  ONE_MINUTE_SHOT_WINDOWS,
} from '../../packages/three-diorama/src/timeline-math';

const CHAPTER_MILESTONES = [
  { label: '00:02 Thana', time: 2.2 },
  { label: '00:13 Boot', time: 13.8 },
  { label: '00:54 Epaulette', time: 54.0 },
  { label: '01:00 Cobalt', time: 60.0 },
  { label: '01:48 Fan', time: 111.0 },
  { label: '02:55 OC Desk', time: 185.0 },
  { label: '03:20 1971 Night', time: 200.0 },
  { label: '03:57 Dawn Bell', time: 237.5 },
  { label: '04:15 Naik Mat', time: 255.0 },
  { label: '04:50 PRB Ledger', time: 290.0 },
];

export interface ThreeDioramaViewportProps {
  initialTime?: number;
}

export function ThreeDioramaViewport({ initialTime = 2.0 }: ThreeDioramaViewportProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const controllerRef = useRef<DioramaController | null>(null);
  const controlsRef = useRef<OrbitControls | null>(null);

  const timeRef = useRef<number>(initialTime);
  const playingRef = useRef<boolean>(false);
  const orbitFreeRef = useRef<boolean>(false);
  const maxDurationRef = useRef<number>(300);

  const [rangeMode, setRangeMode] = useState<'1min' | '5min'>('5min');
  const [time, setTime] = useState<number>(initialTime);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [orbitFree, setOrbitFree] = useState<boolean>(false);
  const [dofEnabled, setDofEnabled] = useState<boolean>(true);
  const [shadowsEnabled, setShadowsEnabled] = useState<boolean>(true);
  const [hudCollapsed, setHudCollapsed] = useState<boolean>(false);
  const [activeShotId, setActiveShotId] = useState<string>('SHOT_001');

  const maxDuration = rangeMode === '5min' ? 300 : 60;
  const shotWindows = rangeMode === '5min' ? FIVE_MINUTE_SHOT_WINDOWS : ONE_MINUTE_SHOT_WINDOWS;

  useEffect(() => {
    maxDurationRef.current = maxDuration;
  }, [maxDuration]);

  useEffect(() => {
    const el = mountRef.current;
    if (!el) return;

    const controller = new DioramaController({
      container: el,
      width: el.clientWidth || 960,
      height: el.clientHeight || 540,
      enablePostProcessing: true,
      forceShadows: true,
      shadowMode: 'basic512',
      disableEnvMapOnSoftwareGl: false,
    });
    controllerRef.current = controller;

    const controls = new OrbitControls(controller.camera, controller.renderer.domElement);
    controls.enableDamping = !controller.isSoftwareGl;
    controls.dampingFactor = 0.08;
    controls.enabled = false;
    controlsRef.current = controls;

    let frameId = 0;
    let renderBusy = false;
    let renderDirty = false;
    let lastTickMs = performance.now();

    function afterDraw(cb: () => void) {
      const gl = controller.renderer.getContext() as WebGL2RenderingContext;
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        const status = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (status === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    }

    function renderOnce(nextT: number) {
      if (orbitFreeRef.current) {
        controls.update();
        controller.renderer.render(controller.scene, controller.camera);
        return;
      }
      const st = controller.renderFrame(nextT);
      setActiveShotId(st.camera.shotId);
    }

    function requestRender() {
      if (renderBusy) {
        renderDirty = true;
        return;
      }
      renderBusy = true;
      frameId = requestAnimationFrame(() => {
        renderDirty = false;
        renderOnce(timeRef.current);
        const done = () => {
          renderBusy = false;
          if (renderDirty) requestRender();
        };
        if (controller.isSoftwareGl) afterDraw(done);
        else done();
      });
    }

    const onControlChange = () => {
      if (orbitFreeRef.current) requestRender();
    };
    controls.addEventListener('change', onControlChange);

    const onSeekEvent = (ev: Event) => {
      const custom = ev as CustomEvent<number>;
      timeRef.current = custom.detail;
      requestRender();
    };
    el.addEventListener('diorama-seek', onSeekEvent);

    const onPlayToggle = () => {
      if (!playingRef.current) return;
      const now = performance.now();
      const dt = Math.min(0.12, (now - lastTickMs) / 1000);
      lastTickMs = now;
      let next = timeRef.current + dt;
      if (next >= maxDurationRef.current) next = 0;
      timeRef.current = next;
      setTime(next);
      renderOnce(next);
      if (playingRef.current) {
        if (controller.isSoftwareGl) afterDraw(onPlayToggle);
        else frameId = requestAnimationFrame(onPlayToggle);
      }
    };

    const onPlayState = () => {
      lastTickMs = performance.now();
      if (playingRef.current) {
        onPlayToggle();
      } else {
        requestRender();
      }
    };
    el.addEventListener('diorama-playstate', onPlayState);

    const ro = new ResizeObserver(() => {
      if (!el) return;
      controller.setSize(el.clientWidth || 960, el.clientHeight || 540);
      requestRender();
    });
    ro.observe(el);

    requestRender();

    return () => {
      ro.disconnect();
      controls.removeEventListener('change', onControlChange);
      el.removeEventListener('diorama-seek', onSeekEvent);
      el.removeEventListener('diorama-playstate', onPlayState);
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      controls.dispose();
      controller.dispose();
      controllerRef.current = null;
      controlsRef.current = null;
    };
  }, []);

  const seekTo = (nextTime: number) => {
    const clamped = Math.max(0, Math.min(maxDuration, nextTime));
    timeRef.current = clamped;
    setTime(clamped);
    orbitFreeRef.current = false;
    setOrbitFree(false);
    if (controlsRef.current) controlsRef.current.enabled = false;
    mountRef.current?.dispatchEvent(new CustomEvent('diorama-seek', { detail: clamped }));
  };

  const togglePlay = () => {
    const next = !isPlaying;
    playingRef.current = next;
    setIsPlaying(next);
    if (next) {
      orbitFreeRef.current = false;
      setOrbitFree(false);
      if (controlsRef.current) controlsRef.current.enabled = false;
    }
    mountRef.current?.dispatchEvent(new Event('diorama-playstate'));
  };

  const toggleOrbit = () => {
    const next = !orbitFree;
    orbitFreeRef.current = next;
    setOrbitFree(next);
    if (next && playingRef.current) {
      playingRef.current = false;
      setIsPlaying(false);
    }
    if (controlsRef.current) {
      controlsRef.current.enabled = next;
      if (next && controllerRef.current) {
        const st = controllerRef.current.applyTime(timeRef.current);
        controlsRef.current.target.set(
          st.camera.target.x,
          st.camera.target.y,
          st.camera.target.z
        );
        controlsRef.current.update();
      }
    }
    mountRef.current?.dispatchEvent(new CustomEvent('diorama-seek', { detail: timeRef.current }));
  };

  const toggleDof = () => {
    const next = !dofEnabled;
    setDofEnabled(next);
    controllerRef.current?.setDofEnabled(next);
    mountRef.current?.dispatchEvent(new CustomEvent('diorama-seek', { detail: timeRef.current }));
  };

  const toggleShadows = () => {
    const next = !shadowsEnabled;
    setShadowsEnabled(next);
    controllerRef.current?.setShadowsEnabled(next);
    mountRef.current?.dispatchEvent(new CustomEvent('diorama-seek', { detail: timeRef.current }));
  };

  const mins = Math.floor(time / 60);
  const secs = (time % 60).toFixed(1).padStart(4, '0');

  return (
    <div
      className="relative w-full aspect-video rounded-lg overflow-hidden border border-slate-300 bg-[#0F172A]"
      data-testid="three-diorama-stage"
      data-active-shot={activeShotId}
    >
      <div ref={mountRef} className="w-full h-full" />

      <div className="pointer-events-none absolute top-3 left-3 px-2.5 py-1 rounded bg-slate-900/85 text-slate-100 text-[11px] font-mono flex items-center gap-2 border border-slate-700/80">
        <span>3D + 2D HYBRID</span>
        <span className="text-slate-400">|</span>
        <span>{activeShotId}</span>
        <span className="text-slate-400">|</span>
        <span className="tabular-nums">
          {String(mins).padStart(2, '0')}:{secs} ({time.toFixed(1)}s)
        </span>
      </div>

      <div className="absolute bottom-3 left-1/2 -translate-x-1/2 w-[min(960px,96%)] flex flex-col items-center pointer-events-none">
        <button
          type="button"
          onClick={() => setHudCollapsed((v) => !v)}
          className="pointer-events-auto inline-flex items-center gap-1 px-3 py-1 rounded-t-md bg-slate-900/90 text-slate-200 text-[11px] font-medium border border-b-0 border-slate-700 hover:bg-slate-800"
        >
          {hudCollapsed ? (
            <>
              <ChevronUp className="w-3.5 h-3.5" />
              <span>Show 3D Dock</span>
            </>
          ) : (
            <>
              <ChevronDown className="w-3.5 h-3.5" />
              <span>Hide 3D Dock</span>
            </>
          )}
        </button>

        {!hudCollapsed && (
          <div className="pointer-events-auto w-full rounded-lg bg-slate-900/92 border border-slate-700 px-3.5 py-2.5 space-y-2 text-xs text-slate-100">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={togglePlay}
                className="inline-flex items-center gap-1.5 px-3 py-1 rounded bg-[#16339B] hover:bg-[#1E40AF] text-white font-semibold"
              >
                {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                <span>{isPlaying ? 'Pause 3D' : 'Play 3D'}</span>
              </button>

              <button
                type="button"
                onClick={() => seekTo(0)}
                className="inline-flex items-center gap-1 px-2 py-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>00:00</span>
              </button>

              <div className="inline-flex items-center p-0.5 rounded bg-slate-800 border border-slate-700 text-[11px]">
                <button
                  type="button"
                  onClick={() => {
                    setRangeMode('1min');
                    if (timeRef.current > 60) seekTo(2.0);
                  }}
                  className={`px-2 py-0.5 rounded ${
                    rangeMode === '1min' ? 'bg-slate-600 text-white' : 'text-slate-300'
                  }`}
                >
                  1m
                </button>
                <button
                  type="button"
                  onClick={() => setRangeMode('5min')}
                  className={`px-2 py-0.5 rounded ${
                    rangeMode === '5min' ? 'bg-[#16339B] text-white' : 'text-slate-300'
                  }`}
                >
                  5m
                </button>
              </div>

              <input
                type="range"
                min={0}
                max={maxDuration}
                step={0.1}
                value={Math.min(maxDuration, time)}
                aria-label="Scrub 3D hybrid timeline"
                onChange={(e) => seekTo(parseFloat(e.target.value))}
                className="flex-1 min-w-[120px] accent-[#3B82F6]"
              />

              <button
                type="button"
                onClick={toggleDof}
                aria-pressed={dofEnabled}
                className={`inline-flex items-center gap-1 px-2 py-1 rounded border text-[11px] font-medium ${
                  dofEnabled
                    ? 'bg-emerald-700/80 border-emerald-500 text-white'
                    : 'bg-slate-800 border-slate-700 text-slate-300 hover:bg-slate-700'
                }`}
              >
                <Eye className="w-3.5 h-3.5" />
                <span>Optical DOF</span>
              </button>

              <button
                type="button"
                onClick={toggleShadows}
                aria-pressed={shadowsEnabled}
                className={`inline-flex items-center gap-1 px-2 py-1 rounded border text-[11px] font-medium ${
                  shadowsEnabled
                    ? 'bg-sky-700/80 border-sky-500 text-white'
                    : 'bg-slate-800 border-slate-700 text-slate-300 hover:bg-slate-700'
                }`}
              >
                <SunMedium className="w-3.5 h-3.5" />
                <span>Shadows</span>
              </button>

              <button
                type="button"
                onClick={toggleOrbit}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded border text-[11px] font-medium ${
                  orbitFree
                    ? 'bg-amber-600 border-amber-500 text-white'
                    : 'bg-slate-800 border-slate-700 text-slate-200 hover:bg-slate-700'
                }`}
              >
                <Compass className="w-3.5 h-3.5" />
                <span>{orbitFree ? 'Free Orbit ON' : 'Director Cam'}</span>
              </button>
            </div>

            <div className="flex flex-wrap gap-1 pt-0.5 border-t border-slate-800">
              {CHAPTER_MILESTONES.filter((m) => m.time <= maxDuration).map((m) => (
                <button
                  key={m.label}
                  type="button"
                  onClick={() => seekTo(m.time)}
                  className="px-2 py-0.5 rounded bg-slate-800/90 hover:bg-slate-700 text-slate-200 border border-slate-700/80 text-[10px] font-mono"
                >
                  {m.label}
                </button>
              ))}
            </div>

            <div className="flex flex-wrap gap-1 max-h-14 overflow-y-auto">
              {shotWindows.map((w) => {
                const isActive = w.shotId === activeShotId;
                return (
                  <button
                    key={w.shotId}
                    type="button"
                    onClick={() => seekTo(w.start + 0.6)}
                    className={`px-1.5 py-0.5 rounded text-[10px] font-mono transition-colors ${
                      isActive
                        ? 'bg-[#DC2626] text-white font-semibold'
                        : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                    }`}
                  >
                    {w.shotId.replace('SHOT_', 'S')}
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
