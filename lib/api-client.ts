export class ApiResponseError extends Error {
  status: number;
  isHtmlFallback: boolean;

  constructor(message: string, status: number, isHtmlFallback = false) {
    super(message);
    this.name = 'ApiResponseError';
    this.status = status;
    this.isHtmlFallback = isHtmlFallback;
  }
}

/**
 * Safely parses a fetch Response as JSON, turning HTML gateway/timeout/error pages
 * (e.g. "<!doctype html>...") into clear, structured Error messages instead of
 * SyntaxError: Unexpected token '<'.
 */
export async function safeParseJsonResponse<T = Record<string, unknown>>(res: Response): Promise<T> {
  const rawText = await res.text();
  const trimmed = rawText.trim();
  const contentType = res.headers.get('content-type') ?? '';
  const looksLikeHtml =
    trimmed.startsWith('<!') ||
    trimmed.toLowerCase().startsWith('<html') ||
    contentType.toLowerCase().includes('text/html');

  if (!trimmed) {
    if (!res.ok) {
      throw new ApiResponseError(`Server returned empty HTTP ${res.status} response`, res.status, false);
    }
    return {} as T;
  }

  if (looksLikeHtml) {
    const statusHint =
      res.status === 504 || res.status === 502
        ? 'Gateway timeout while processing request (HTTP ' + res.status + ')'
        : `Server returned an HTML error page instead of JSON (HTTP ${res.status})`;
    throw new ApiResponseError(statusHint, res.status, true);
  }

  try {
    return JSON.parse(trimmed) as T;
  } catch {
    throw new ApiResponseError(
      `Invalid JSON response from server (HTTP ${res.status}): ${trimmed.slice(0, 120)}`,
      res.status,
      false
    );
  }
}

export interface ClientRenderJob<TResult = Record<string, unknown>> {
  jobId: string;
  jobType: 'PROJECT_RENDER' | 'COMBINED_SBS';
  targetId: string;
  status: 'IN_PROGRESS' | 'COMPLETED' | 'FAILED';
  progressPct: number;
  stageLabel: string;
  result: TResult | null;
  errorMessage: string | null;
}

export async function pollRenderJob<TResult = Record<string, unknown>>(opts: {
  statusUrl: string;
  onProgress?: (job: ClientRenderJob<TResult>) => void;
  intervalMs?: number;
  signal?: AbortSignal;
}): Promise<ClientRenderJob<TResult>> {
  const intervalMs = opts.intervalMs ?? 1800;

  while (true) {
    if (opts.signal?.aborted) {
      throw new Error('Polling cancelled');
    }

    const res = await fetch(opts.statusUrl, {
      cache: 'no-store',
      signal: opts.signal,
    });
    const payload = await safeParseJsonResponse<{
      job?: ClientRenderJob<TResult> | null;
      error?: string;
    }>(res);

    if (!res.ok) {
      throw new Error(payload.error ?? `Status check failed (HTTP ${res.status})`);
    }

    const job = payload.job;
    if (!job) {
      throw new Error('Render job is no longer active');
    }

    opts.onProgress?.(job);

    if (job.status === 'COMPLETED') {
      return job;
    }
    if (job.status === 'FAILED') {
      throw new Error(job.errorMessage ?? 'Background render job failed');
    }

    await new Promise<void>((resolve, reject) => {
      const timer = setTimeout(resolve, intervalMs);
      opts.signal?.addEventListener(
        'abort',
        () => {
          clearTimeout(timer);
          reject(new Error('Polling cancelled'));
        },
        { once: true }
      );
    });
  }
}

