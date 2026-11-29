'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import {
  Columns2,
  Download,
  ExternalLink,
  Film,
  Pause,
  Play,
  RotateCcw,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { ONE_MINUTE_POLICE_SHOTS, ONE_MINUTE_PROJECT_ID } from '../../lib/one-min-seed';
import { FIVE_MINUTE_POLICE_SHOTS, FIVE_MINUTE_PROJECT_ID } from '../../lib/five-min-seed';
import { findShotAtTime, formatVideoClock } from '../../lib/video-sync';
import {
  pollRenderJob,
  safeParseJsonResponse,
  type ClientRenderJob,
} from '../../lib/api-client';

export interface FullVideoComparisonPanelProps {
  referenceUrl?: string;
  reconstructedUrl?: string | null;
  onRendered?: () => void | Promise<void>;
}

const BEAT_MARKERS_1MIN = [
  { time: 0.0, end: 3.767, label: '00:00 Thana' },
  { time: 3.767, end: 9.233, label: '00:04 Tea' },
  { time: 9.233, end: 12.933, label: '00:09 Jeep' },
  { time: 12.933, end: 14.5, label: '00:13 Boots' },
  { time: 16.0, end: 21.267, label: '00:16 ASP' },
  { time: 23.233, end: 27.5, label: '00:23 Salute' },
  { time: 27.5, end: 37.8, label: '00:28 Grade 9' },
  { time: 40.7, end: 47.0, label: '00:41 Constable' },
  { time: 47.0, end: 55.6, label: '00:47 SP 20y' },
  { time: 55.6, end: 60.0, label: '00:56 Cobalt' },
];

const BEAT_MARKERS_5MIN = [
  { time: 0.0, end: 23.2, label: '00:00 Thana & Jeep' },
  { time: 23.233, end: 40.7, label: '00:23 Salute & Grade 9' },
  { time: 47.0, end: 60.0, label: '00:47 SP Dial' },
  { time: 60.0, end: 75.0, label: '01:00 Cobalt Title' },
  { time: 85.0, end: 105.0, label: '01:25 Constable Badge' },
  { time: 105.0, end: 114.0, label: '01:45 9-Card Fan' },
  { time: 114.0, end: 138.0, label: '01:54 Platoon 1.3L' },
  { time: 138.0, end: 144.0, label: '02:18 Probation 2y' },
  { time: 144.0, end: 151.0, label: '02:24 Grade 17 Mat' },
  { time: 151.0, end: 180.0, label: '02:31 Roman Map' },
  { time: 180.0, end: 196.0, label: '03:00 OC Office' },
  { time: 196.0, end: 223.0, label: '03:16 1971 Rajarbagh' },
  { time: 223.0, end: 247.0, label: '03:43 Bell & Museum' },
  { time: 247.0, end: 284.0, label: '04:07 Naik & ASI' },
  { time: 284.0, end: 300.0, label: '04:44 100y PRB Book' },
];

type AudioSource = 'reference' | 'studio' | 'muted';
type DurationMode = '1min' | '5min';

export function FullVideoComparisonPanel({
  onRendered,
}: FullVideoComparisonPanelProps) {
  const refVideoRef = useRef<HTMLVideoElement | null>(null);
  const reconVideoRef = useRef<HTMLVideoElement | null>(null);
  const combinedVideoRef = useRef<HTMLVideoElement | null>(null);

  const [durationMode, setDurationMode] = useState<DurationMode>('5min');
  const [reconUrlMap, setReconUrlMap] = useState<Record<DurationMode, string | null>>({
    '1min': null,
    '5min': null,
  });
  const [combinedUrlMap, setCombinedUrlMap] = useState<Record<DurationMode, string | null>>({
    '1min': null,
    '5min': null,
  });
  const [viewMode, setViewMode] = useState<'dual' | 'combined'>('dual');
  const [isBuildingCombined, setIsBuildingCombined] = useState(false);
  const [cacheNonce, setCacheNonce] = useState<number>(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(300);
  const [audioSource, setAudioSource] = useState<AudioSource>('reference');
  const [playbackRate, setPlaybackRate] = useState<0.5 | 1 | 1.5>(1);
  const [isRendering, setIsRendering] = useState(false);
  const [renderError, setRenderError] = useState<string | null>(null);
  const [jobProgress, setJobProgress] = useState<{ pct: number; stage: string } | null>(null);
  const pollAbortRef = useRef<AbortController | null>(null);

  const is5Min = durationMode === '5min';
  const activeProjectId = is5Min ? FIVE_MINUTE_PROJECT_ID : ONE_MINUTE_PROJECT_ID;
  const activeShots = is5Min ? FIVE_MINUTE_POLICE_SHOTS : ONE_MINUTE_POLICE_SHOTS;
  const activeMarkers = is5Min ? BEAT_MARKERS_5MIN : BEAT_MARKERS_1MIN;
  const referenceUrl = is5Min
    ? '/renders/reference_police_ranks_5min.mp4'
    : '/renders/reference_police_ranks_1min.mp4';

  const resolvedReconUrl = reconUrlMap[durationMode];
  const resolvedCombinedUrl = combinedUrlMap[durationMode];

  const reconSrc = resolvedReconUrl
    ? cacheNonce > 0
      ? `${resolvedReconUrl}?v=${cacheNonce}`
      : resolvedReconUrl
    : null;

  const combinedSrc = resolvedCombinedUrl
    ? cacheNonce > 0
      ? `${resolvedCombinedUrl}?v=${cacheNonce}`
      : resolvedCombinedUrl
    : null;

  async function attachRenderPoll(
    targetMode: DurationMode,
    targetProjectId: string,
    initialJob: ClientRenderJob<{ videoUrl?: string; sideBySideUrl?: string | null }>
  ) {
    pollAbortRef.current?.abort();
    const abortCtrl = new AbortController();
    pollAbortRef.current = abortCtrl;

    setIsRendering(true);
    setRenderError(null);
    setJobProgress({ pct: initialJob.progressPct, stage: initialJob.stageLabel });

    try {
      const finished = await pollRenderJob<{ videoUrl?: string; sideBySideUrl?: string | null }>({
        statusUrl: `/api/projects/${targetProjectId}/render?jobId=${encodeURIComponent(initialJob.jobId)}`,
        signal: abortCtrl.signal,
        onProgress: (j) => {
          setJobProgress({ pct: j.progressPct, stage: j.stageLabel });
        },
      });
      const renderOut = finished.result ?? {};
      setReconUrlMap((prev) => ({
        ...prev,
        [targetMode]: renderOut.videoUrl ?? `/renders/${targetProjectId}_v1.mp4`,
      }));
      if (renderOut.sideBySideUrl) {
        setCombinedUrlMap((prev) => ({
          ...prev,
          [targetMode]: renderOut.sideBySideUrl ?? null,
        }));
      }
      setCacheNonce(Date.now());
      if (onRendered) {
        await onRendered();
      }
    } catch (err) {
      if (err instanceof Error && err.message === 'Polling cancelled') return;
      setRenderError(err instanceof Error ? err.message : 'Render error');
    } finally {
      setIsRendering(false);
      setJobProgress(null);
    }
  }

  async function attachCombinedPoll(
    targetMode: DurationMode,
    initialJob: ClientRenderJob<{ publicUrl?: string }>
  ) {
    pollAbortRef.current?.abort();
    const abortCtrl = new AbortController();
    pollAbortRef.current = abortCtrl;

    setIsBuildingCombined(true);
    setRenderError(null);
    setJobProgress({ pct: initialJob.progressPct, stage: initialJob.stageLabel });

    try {
      const finished = await pollRenderJob<{ publicUrl?: string }>({
        statusUrl: `/api/comparison?mode=${targetMode}&jobId=${encodeURIComponent(initialJob.jobId)}`,
        signal: abortCtrl.signal,
        onProgress: (j) => {
          setJobProgress({ pct: j.progressPct, stage: j.stageLabel });
        },
      });
      const publicUrl = finished.result?.publicUrl;
      if (publicUrl) {
        setCombinedUrlMap((prev) => ({
          ...prev,
          [targetMode]: publicUrl ?? null,
        }));
      }
      setCacheNonce(Date.now());
      setViewMode('combined');
    } catch (err) {
      if (err instanceof Error && err.message === 'Polling cancelled') return;
      setRenderError(err instanceof Error ? err.message : 'Combined build error');
    } finally {
      setIsBuildingCombined(false);
      setJobProgress(null);
    }
  }

  useEffect(() => {
    let active = true;
    type ComparisonStateResponse = {
      reconstructionUrl?: string | null;
      combinedUrl?: string | null;
      job?: ClientRenderJob<{ publicUrl?: string }> | null;
      renderJob?: ClientRenderJob<{ videoUrl?: string; sideBySideUrl?: string | null }> | null;
    };
    Promise.all([
      fetch('/api/comparison?mode=1min').then((r) =>
        r.ok ? safeParseJsonResponse<ComparisonStateResponse>(r) : null
      ),
      fetch('/api/comparison?mode=5min').then((r) =>
        r.ok ? safeParseJsonResponse<ComparisonStateResponse>(r) : null
      ),
    ])
      .then(([d1, d5]) => {
        if (!active) return;
        setReconUrlMap({
          '1min': d1?.reconstructionUrl ?? null,
          '5min': d5?.reconstructionUrl ?? null,
        });
        setCombinedUrlMap({
          '1min': d1?.combinedUrl ?? null,
          '5min': d5?.combinedUrl ?? null,
        });
        if (d5?.renderJob?.status === 'IN_PROGRESS') {
          void attachRenderPoll('5min', FIVE_MINUTE_PROJECT_ID, d5.renderJob);
        } else if (d5?.job?.status === 'IN_PROGRESS') {
          void attachCombinedPoll('5min', d5.job);
        } else if (d1?.renderJob?.status === 'IN_PROGRESS') {
          void attachRenderPoll('1min', ONE_MINUTE_PROJECT_ID, d1.renderJob);
        } else if (d1?.job?.status === 'IN_PROGRESS') {
          void attachCombinedPoll('1min', d1.job);
        }
      })
      .catch(() => undefined);

    return () => {
      active = false;
      pollAbortRef.current?.abort();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const refEl = refVideoRef.current;
    const reconEl = reconVideoRef.current;
    const combinedEl = combinedVideoRef.current;
    if (refEl) {
      refEl.muted = audioSource !== 'reference';
      refEl.playbackRate = playbackRate;
    }
    if (reconEl) {
      reconEl.muted = audioSource !== 'studio';
      reconEl.playbackRate = playbackRate;
    }
    if (combinedEl) {
      combinedEl.muted = audioSource === 'muted';
      combinedEl.playbackRate = playbackRate;
    }
  }, [audioSource, playbackRate, reconSrc, combinedSrc, viewMode, durationMode]);

  const activeShot = useMemo(
    () => findShotAtTime(activeShots, currentTime) ?? activeShots[0],
    [activeShots, currentTime]
  );

  function switchDurationMode(nextMode: DurationMode) {
    refVideoRef.current?.pause();
    reconVideoRef.current?.pause();
    combinedVideoRef.current?.pause();
    setIsPlaying(false);
    setCurrentTime(0);
    setDuration(nextMode === '5min' ? 300 : 60);
    setDurationMode(nextMode);

    if (!isRendering && !isBuildingCombined) {
      fetch(`/api/comparison?mode=${nextMode}`)
        .then((r) =>
          r.ok
            ? safeParseJsonResponse<{
                reconstructionUrl?: string | null;
                combinedUrl?: string | null;
                job?: ClientRenderJob<{ publicUrl?: string }> | null;
                renderJob?: ClientRenderJob<{ videoUrl?: string; sideBySideUrl?: string | null }> | null;
              }>(r)
            : null
        )
        .then((data) => {
          if (!data) return;
          setReconUrlMap((prev) => ({
            ...prev,
            [nextMode]: data.reconstructionUrl ?? prev[nextMode],
          }));
          setCombinedUrlMap((prev) => ({
            ...prev,
            [nextMode]: data.combinedUrl ?? prev[nextMode],
          }));
          const pid = nextMode === '5min' ? FIVE_MINUTE_PROJECT_ID : ONE_MINUTE_PROJECT_ID;
          if (data.renderJob?.status === 'IN_PROGRESS') {
            void attachRenderPoll(nextMode, pid, data.renderJob);
          } else if (data.job?.status === 'IN_PROGRESS') {
            void attachCombinedPoll(nextMode, data.job);
          }
        })
        .catch(() => undefined);
    }
  }

  async function togglePlay() {
    if (viewMode === 'combined') {
      const combEl = combinedVideoRef.current;
      if (!combEl) return;
      if (isPlaying) {
        combEl.pause();
        setIsPlaying(false);
        return;
      }
      await combEl.play().catch(() => undefined);
      setIsPlaying(!combEl.paused);
      return;
    }

    const refEl = refVideoRef.current;
    const reconEl = reconVideoRef.current;
    if (!refEl) return;

    if (isPlaying) {
      refEl.pause();
      reconEl?.pause();
      setIsPlaying(false);
      return;
    }

    if (reconEl && Math.abs(reconEl.currentTime - refEl.currentTime) > 0.15) {
      reconEl.currentTime = refEl.currentTime;
    }

    const plays: Array<Promise<void>> = [refEl.play()];
    if (reconEl && reconSrc) {
      plays.push(reconEl.play());
    }
    await Promise.allSettled(plays);
    setIsPlaying(!refEl.paused);
  }

  function seekBoth(nextTime: number) {
    const clamped = Math.max(0, Math.min(duration, nextTime));
    const refEl = refVideoRef.current;
    const reconEl = reconVideoRef.current;
    const combEl = combinedVideoRef.current;
    if (refEl && refEl.readyState >= 1) refEl.currentTime = clamped;
    if (reconEl && reconSrc && reconEl.readyState >= 1) {
      reconEl.currentTime = clamped;
    }
    if (combEl && combinedSrc && combEl.readyState >= 1) {
      combEl.currentTime = clamped;
    }
    setCurrentTime(clamped);
  }

  function handleRestart() {
    const refEl = refVideoRef.current;
    const reconEl = reconVideoRef.current;
    const combEl = combinedVideoRef.current;
    if (refEl) {
      refEl.pause();
      refEl.currentTime = 0;
    }
    if (reconEl && reconEl.readyState >= 1) {
      reconEl.pause();
      reconEl.currentTime = 0;
    }
    if (combEl && combEl.readyState >= 1) {
      combEl.pause();
      combEl.currentTime = 0;
    }
    setIsPlaying(false);
    setCurrentTime(0);
  }

  function handleReferenceTimeUpdate() {
    const refEl = refVideoRef.current;
    const reconEl = reconVideoRef.current;
    if (!refEl) return;
    const t = refEl.currentTime;
    setCurrentTime(t);
    if (
      isPlaying &&
      reconEl &&
      reconSrc &&
      reconEl.readyState >= 2 &&
      Math.abs(reconEl.currentTime - t) > 0.15
    ) {
      reconEl.currentTime = t;
    }
  }

  async function handleRenderActive() {
    pollAbortRef.current?.abort();
    const abortCtrl = new AbortController();
    pollAbortRef.current = abortCtrl;

    const targetMode = durationMode;
    const targetProjectId = activeProjectId;
    setIsRendering(true);
    setRenderError(null);
    setJobProgress({ pct: 2, stage: `Starting ${targetMode} render job…` });
    try {
      const res = await fetch(`/api/projects/${targetProjectId}/render`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ async: true }),
        signal: abortCtrl.signal,
      });
      const json = await safeParseJsonResponse<{
        error?: string;
        async?: boolean;
        job?: ClientRenderJob<{ videoUrl?: string; sideBySideUrl?: string | null }>;
        videoUrl?: string;
        sideBySideUrl?: string | null;
      }>(res);
      if (!res.ok) {
        throw new Error(json.error ?? `Failed to render ${targetMode} reconstruction`);
      }

      if (json.async && json.job) {
        await attachRenderPoll(targetMode, targetProjectId, json.job);
        return;
      }

      setReconUrlMap((prev) => ({
        ...prev,
        [targetMode]: json.videoUrl ?? `/renders/${targetProjectId}_v1.mp4`,
      }));
      if (json.sideBySideUrl) {
        setCombinedUrlMap((prev) => ({
          ...prev,
          [targetMode]: json.sideBySideUrl ?? null,
        }));
      }
      setCacheNonce(Date.now());
      if (onRendered) {
        await onRendered();
      }
    } catch (err) {
      if (err instanceof Error && err.message === 'Polling cancelled') return;
      setRenderError(err instanceof Error ? err.message : 'Render error');
      setIsRendering(false);
      setJobProgress(null);
    }
  }

  async function handleBuildCombinedMp4() {
    pollAbortRef.current?.abort();
    const abortCtrl = new AbortController();
    pollAbortRef.current = abortCtrl;

    const targetMode = durationMode;
    setIsBuildingCombined(true);
    setRenderError(null);
    setJobProgress({ pct: 5, stage: `Starting ${targetMode} side-by-side merge…` });
    try {
      const res = await fetch('/api/comparison', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ mode: targetMode, async: true }),
        signal: abortCtrl.signal,
      });
      const json = await safeParseJsonResponse<{
        error?: string;
        async?: boolean;
        job?: ClientRenderJob<{ publicUrl?: string }>;
        publicUrl?: string;
      }>(res);
      if (!res.ok) {
        throw new Error(json.error ?? 'Failed to compile combined side-by-side MP4');
      }

      if (json.async && json.job) {
        await attachCombinedPoll(targetMode, json.job);
        return;
      }

      if (json.publicUrl) {
        setCombinedUrlMap((prev) => ({
          ...prev,
          [targetMode]: json.publicUrl ?? null,
        }));
      }
      setCacheNonce(Date.now());
      setViewMode('combined');
    } catch (err) {
      if (err instanceof Error && err.message === 'Polling cancelled') return;
      setRenderError(err instanceof Error ? err.message : 'Combined build error');
      setIsBuildingCombined(false);
      setJobProgress(null);
    }
  }

  return (
    <section
      data-testid="full-video-comparison"
      data-current-time={currentTime.toFixed(1)}
      className="bg-white border border-slate-200 rounded-lg p-5 space-y-4"
    >
      <div className="space-y-3">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 className="text-base font-semibold text-slate-900">
              {is5Min
                ? 'Full 5-Minute Side-by-Side Comparison (00:00 – 05:00)'
                : '1-Minute Full Video Side-by-Side Comparison (00:00 – 01:00)'}
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Synchronized dual 1280×720 30fps playback: Original Bangladesh Police Ranks (ukgbxNHllMY) vs. Three.js 3D + 2D Hybrid Reconstruction.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Duration Switcher */}
            <div className="inline-flex items-center p-0.5 bg-slate-100 border border-slate-200 rounded-md">
              <button
                type="button"
                onClick={() => switchDurationMode('1min')}
                className={`px-2.5 py-1 text-xs font-medium rounded ${
                  !is5Min ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                1-Min (00:00–01:00)
              </button>
              <button
                type="button"
                onClick={() => switchDurationMode('5min')}
                className={`px-2.5 py-1 text-xs font-medium rounded ${
                  is5Min ? 'bg-[#16339B] text-white shadow-xs' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                5-Min Full (00:00–05:00)
              </button>
            </div>

            <div className="inline-flex items-center p-0.5 bg-slate-100 border border-slate-200 rounded-md">
              <button
                type="button"
                onClick={() => {
                  combinedVideoRef.current?.pause();
                  setIsPlaying(false);
                  setViewMode('dual');
                }}
                className={`px-2.5 py-1 text-xs font-medium rounded ${
                  viewMode === 'dual'
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Dual Synced Players
              </button>
              <button
                type="button"
                onClick={() => {
                  refVideoRef.current?.pause();
                  reconVideoRef.current?.pause();
                  setIsPlaying(false);
                  setViewMode('combined');
                }}
                className={`inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium rounded ${
                  viewMode === 'combined'
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <Columns2 className="w-3.5 h-3.5" />
                <span>Combined 1-File MP4</span>
              </button>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-end gap-2 pt-2 border-t border-slate-100">
          {combinedSrc ? (
            <a
              href={combinedSrc}
              download={
                is5Min
                  ? 'police-ranks-5min-side-by-side_v1.mp4'
                  : 'police-ranks-1min-side-by-side_v1.mp4'
              }
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold border border-emerald-300 bg-emerald-50 text-emerald-800 rounded-md hover:bg-emerald-100"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Download Side-by-Side MP4</span>
            </a>
          ) : (
            <button
              type="button"
              disabled={isBuildingCombined || !reconSrc}
              onClick={handleBuildCombinedMp4}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold border border-slate-300 text-slate-800 rounded-md hover:bg-slate-50 disabled:opacity-60"
            >
              <Columns2 className="w-3.5 h-3.5" />
              <span>{isBuildingCombined ? 'Merging Side-by-Side…' : 'Build Combined MP4'}</span>
            </button>
          )}
          <Link
            href={`/projects/${activeProjectId}/storyboard`}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold border border-slate-300 text-slate-800 rounded-md hover:bg-slate-50"
          >
            <ExternalLink className="w-3.5 h-3.5" />
            <span>Open {is5Min ? '5-Min' : '1-Min'} Storyboard</span>
          </Link>
          <button
            type="button"
            disabled={isRendering}
            onClick={handleRenderActive}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold bg-[#16339B] text-white rounded-md hover:bg-[#0D216E] disabled:opacity-60"
          >
            <Film className="w-3.5 h-3.5" />
            <span>
              {isRendering
                ? `Rendering ${is5Min ? '300s' : '60s'} MP4…`
                : reconSrc
                  ? `Re-Render ${is5Min ? '5-Min' : '1-Min'} MP4`
                  : `Render ${is5Min ? '5-Min' : '1-Min'} MP4`}
            </span>
          </button>
        </div>
      </div>

      {jobProgress && (
        <div role="status" className="p-3 bg-blue-50 border border-blue-200 rounded space-y-1.5">
          <div className="flex items-center justify-between text-xs font-medium text-slate-800">
            <span>{jobProgress.stage}</span>
            <span className="font-mono tabular-nums text-[#16339B]">{jobProgress.pct}%</span>
          </div>
          <div className="w-full h-1.5 bg-blue-100 rounded overflow-hidden">
            <div
              className="h-full bg-[#16339B] transition-all duration-300"
              style={{ width: `${Math.max(4, jobProgress.pct)}%` }}
            />
          </div>
        </div>
      )}

      {renderError && (
        <div role="alert" className="p-3 bg-red-50 border border-red-200 rounded text-xs text-red-800">
          {renderError}
        </div>
      )}

      {viewMode === 'combined' ? (
        <div className="space-y-2">
          <div className="flex items-center justify-between text-xs font-mono text-slate-600">
            <span className="font-semibold text-slate-900">
              COMBINED {is5Min ? '5-MINUTE (300s)' : '1-MINUTE (60s)'} SIDE-BY-SIDE COMPARISON MP4 (1920×660 · 30fps)
            </span>
            <span className="tabular-nums">
              {combinedSrc ? 'Original Left · Onyo Alap Right' : 'Ready to merge'}
            </span>
          </div>
          {combinedSrc ? (
            <div className="w-full aspect-[1920/660] rounded-md border border-slate-300 overflow-hidden bg-slate-950">
              <video
                ref={combinedVideoRef}
                data-testid="combined-sbs-video"
                aria-label="Combined Side-by-Side Comparison MP4"
                src={combinedSrc}
                playsInline
                controls
                preload="metadata"
                onLoadedMetadata={(e) => {
                  const dur = e.currentTarget.duration;
                  if (Number.isFinite(dur) && dur > 10) setDuration(dur);
                  e.currentTarget.playbackRate = playbackRate;
                  e.currentTarget.muted = audioSource === 'muted';
                }}
                onTimeUpdate={(e) => setCurrentTime(e.currentTarget.currentTime)}
                onPlay={() => setIsPlaying(true)}
                onPause={() => setIsPlaying(false)}
                onEnded={() => setIsPlaying(false)}
                className="w-full h-full object-contain"
              />
            </div>
          ) : (
            <div className="w-full py-12 rounded-md border border-slate-300 bg-slate-900 text-slate-200 flex flex-col items-center justify-center gap-3 text-center px-4">
              <p className="text-sm font-semibold">Combined 1-File Side-by-Side MP4 Not Built Yet</p>
              <button
                type="button"
                disabled={isBuildingCombined || !reconSrc}
                onClick={handleBuildCombinedMp4}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold bg-[#16339B] text-white rounded-md hover:bg-[#0D216E] disabled:opacity-60"
              >
                <Columns2 className="w-3.5 h-3.5" />
                <span>{isBuildingCombined ? 'Merging Side-by-Side…' : `Generate Combined ${is5Min ? '300s' : '60s'} MP4`}</span>
              </button>
            </div>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-xs font-mono text-slate-600">
              <span className="font-semibold text-slate-900">
                ORIGINAL REFERENCE ({is5Min ? '00:00–05:00' : '00:00–01:00'})
              </span>
              <span className="tabular-nums">ukgbxNHllMY · 1280×720</span>
            </div>
            <div className="aspect-video w-full rounded-md border border-slate-300 overflow-hidden bg-slate-950">
              <video
                ref={refVideoRef}
                data-testid="ref-video"
                aria-label="Original Reference Video"
                src={referenceUrl}
                playsInline
                preload="metadata"
                onLoadedMetadata={(e) => {
                  const dur = e.currentTarget.duration;
                  if (Number.isFinite(dur) && dur > 10) setDuration(dur);
                  e.currentTarget.playbackRate = playbackRate;
                  e.currentTarget.muted = audioSource !== 'reference';
                }}
                onTimeUpdate={handleReferenceTimeUpdate}
                onEnded={() => {
                  setIsPlaying(false);
                  reconVideoRef.current?.pause();
                }}
                className="w-full h-full object-contain"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-xs font-mono text-slate-600">
              <span className="font-semibold text-[#16339B]">
                ONYO ALAP RECONSTRUCTION ({is5Min ? '300.0s' : '60.0s'})
              </span>
              <span className="tabular-nums">
                {reconSrc ? 'Three.js 3D + 2D Hybrid · H.264' : 'Pending Render'}
              </span>
            </div>
            <div className="aspect-video w-full rounded-md border border-slate-300 overflow-hidden bg-slate-950">
              {reconSrc ? (
                <video
                  ref={reconVideoRef}
                  data-testid="recon-video"
                  aria-label="Onyo Alap Reconstructed Video"
                  src={reconSrc}
                  playsInline
                  preload="metadata"
                  onLoadedMetadata={(e) => {
                    e.currentTarget.playbackRate = playbackRate;
                    e.currentTarget.muted = audioSource !== 'studio';
                    if (refVideoRef.current && refVideoRef.current.currentTime > 0) {
                      e.currentTarget.currentTime = refVideoRef.current.currentTime;
                    }
                  }}
                  className="w-full h-full object-contain"
                />
              ) : (
                <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center bg-slate-900 text-slate-200 space-y-3">
                  <p className="text-sm font-semibold">
                    {is5Min ? '5-Minute Reconstruction Pending' : '1-Minute Reconstruction Pending'}
                  </p>
                  <p className="text-xs text-slate-400 max-w-sm">
                    Click Render {is5Min ? '5-Min' : '1-Min'} MP4 above to compile all {activeShots.length} shots into a synced H.264 MP4.
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Synchronized Transport Controls */}
      <div className="p-4 bg-slate-50 border border-slate-200 rounded-md space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={togglePlay}
              aria-label={isPlaying ? 'Pause Synced' : 'Play Synced'}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold bg-slate-900 text-white rounded-md hover:bg-slate-800"
            >
              {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
              <span>{isPlaying ? 'Pause Synced' : 'Play Synced'}</span>
            </button>
            <button
              type="button"
              onClick={handleRestart}
              aria-label="Restart both videos"
              className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium bg-white border border-slate-300 text-slate-700 rounded-md hover:bg-slate-100"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Restart</span>
            </button>
            <span className="ml-2 text-xs font-mono tabular-nums text-slate-800">
              {formatVideoClock(currentTime)} / {formatVideoClock(duration)}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="inline-flex items-center p-0.5 bg-white border border-slate-300 rounded-md">
              <button
                type="button"
                onClick={() => setAudioSource('reference')}
                className={`inline-flex items-center gap-1 px-2 py-1 text-xs font-medium rounded ${
                  audioSource === 'reference'
                    ? 'bg-[#16339B] text-white'
                    : 'text-slate-700 hover:bg-slate-100'
                }`}
              >
                <Volume2 className="w-3 h-3" />
                <span>Reference Audio</span>
              </button>
              <button
                type="button"
                onClick={() => setAudioSource('studio')}
                className={`inline-flex items-center gap-1 px-2 py-1 text-xs font-medium rounded ${
                  audioSource === 'studio'
                    ? 'bg-[#16339B] text-white'
                    : 'text-slate-700 hover:bg-slate-100'
                }`}
              >
                <Volume2 className="w-3 h-3" />
                <span>Studio Render Audio</span>
              </button>
              <button
                type="button"
                onClick={() => setAudioSource('muted')}
                className={`inline-flex items-center gap-1 px-2 py-1 text-xs font-medium rounded ${
                  audioSource === 'muted'
                    ? 'bg-slate-900 text-white'
                    : 'text-slate-700 hover:bg-slate-100'
                }`}
              >
                <VolumeX className="w-3 h-3" />
                <span>Mute</span>
              </button>
            </div>

            <div className="inline-flex items-center p-0.5 bg-white border border-slate-300 rounded-md">
              {([0.5, 1, 1.5] as const).map((rate) => (
                <button
                  key={rate}
                  type="button"
                  onClick={() => setPlaybackRate(rate)}
                  className={`px-2 py-1 text-xs font-mono tabular-nums rounded ${
                    playbackRate === rate
                      ? 'bg-slate-900 text-white font-semibold'
                      : 'text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  {rate}x
                </button>
              ))}
            </div>
          </div>
        </div>

        <div>
          <input
            type="range"
            aria-label="Master synchronized scrubber"
            min={0}
            max={duration}
            step={0.1}
            value={currentTime}
            onChange={(e) => seekBoth(Number(e.target.value))}
            className="w-full accent-[#16339B]"
          />
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {activeMarkers.map((beat) => {
            const active = currentTime >= beat.time && currentTime < beat.end;
            return (
              <button
                key={`${beat.time}-${beat.label}`}
                type="button"
                onClick={() => seekBoth(beat.time)}
                className={`px-2 py-1 text-[11px] font-mono tabular-nums rounded border transition-colors ${
                  active
                    ? 'bg-[#D81919] text-white border-[#D81919] font-semibold'
                    : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-100'
                }`}
              >
                {beat.label}
              </button>
            );
          })}
        </div>

        <div className="pt-2 border-t border-slate-200 flex flex-wrap items-center justify-between gap-2 text-xs">
          <div className="text-slate-900 font-medium">
            <span className="font-mono text-[#16339B] mr-2">
              {activeShot.shotId} ({activeShot.startTime.toFixed(1)}–{activeShot.endTime.toFixed(1)}s)
            </span>
            <span>{activeShot.title}</span>
          </div>
          <div className="font-mono text-[11px] text-slate-500">
            Template: {activeShot.templateType}
          </div>
        </div>
      </div>
    </section>
  );
}
