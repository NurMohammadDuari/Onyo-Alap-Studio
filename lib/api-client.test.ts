import test from 'node:test';
import assert from 'node:assert/strict';
import { ApiResponseError, safeParseJsonResponse } from './api-client';

test('safeParseJsonResponse parses valid JSON payloads', async () => {
  const res = new Response(JSON.stringify({ ok: true, count: 3 }), {
    status: 200,
    headers: { 'content-type': 'application/json' },
  });
  const data = await safeParseJsonResponse<{ ok: boolean; count: number }>(res);
  assert.equal(data.ok, true);
  assert.equal(data.count, 3);
});

test('safeParseJsonResponse converts HTML doctype gateway timeout into descriptive ApiResponseError', async () => {
  const res = new Response('<!doctype html><html><body>504 Gateway Time-out</body></html>', {
    status: 504,
    headers: { 'content-type': 'text/html' },
  });
  await assert.rejects(
    () => safeParseJsonResponse(res),
    (err: unknown) => {
      assert.ok(err instanceof ApiResponseError);
      assert.equal(err.status, 504);
      assert.equal(err.isHtmlFallback, true);
      assert.match(err.message, /504/);
      return true;
    }
  );
});

test('safeParseJsonResponse handles HTML error pages even when content-type is omitted', async () => {
  const res = new Response('<!DOCTYPE html><html><title>502 Bad Gateway</title></html>', {
    status: 502,
  });
  await assert.rejects(
    () => safeParseJsonResponse(res),
    (err: unknown) => {
      assert.ok(err instanceof ApiResponseError);
      assert.equal(err.isHtmlFallback, true);
      return true;
    }
  );
});

test('safeParseJsonResponse preserves valid error JSON payloads for caller inspection', async () => {
  const res = new Response(JSON.stringify({ error: 'Approval required' }), {
    status: 403,
    headers: { 'content-type': 'application/json' },
  });
  const data = await safeParseJsonResponse<{ error: string }>(res);
  assert.equal(data.error, 'Approval required');
});
