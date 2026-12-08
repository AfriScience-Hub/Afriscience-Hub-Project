import { NextRequest } from 'next/server';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';
// Vercel caps route handlers by platform default; a cold Render instance needs
// up to a minute to boot, so ask for room before the platform kills the proxy.
export const maxDuration = 120;

const API_TARGET = (
  process.env.API_PROXY_TARGET || 'https://ash-be-1.onrender.com/api/v1'
).replace(/\/+$/, '');

/**
 * Same-origin API proxy.
 *
 * This replaces the `rewrites()` entry in next.config.ts because Next's
 * built-in rewrite proxy imposes a hard 30s timeout on external destinations
 * (see node_modules/next/dist/server/lib/router-utils/proxy-request.js) and
 * answers with a bare `500 Internal Server Error`. A cold Render instance takes
 * 30-60s to boot, so the first request after an idle period died inside Next
 * before the backend ever received it. A normal `fetch` here has no such cap.
 *
 * Keeping the request on our own origin is also what keeps the HttpOnly refresh
 * cookie first-party; pointing the browser at the backend directly would make
 * it a third-party cookie and break token refresh.
 */
const UPSTREAM_TIMEOUT_MS = 120_000;

/**
 * Hop-by-hop headers belong to a single connection and must not be forwarded.
 * `accept-encoding` is dropped so undici negotiates and decompresses the body
 * itself; `content-length` is dropped because we buffer and re-measure.
 */
const REQUEST_HEADERS_TO_DROP = new Set([
  'accept-encoding',
  'connection',
  'content-length',
  'host',
  'keep-alive',
  'proxy-authenticate',
  'proxy-authorization',
  'te',
  'trailer',
  'transfer-encoding',
  'upgrade',
]);

/** The body has already been decompressed, so its encoding headers are stale. */
const RESPONSE_HEADERS_TO_DROP = new Set([
  'connection',
  'content-encoding',
  'content-length',
  'keep-alive',
  'transfer-encoding',
]);

/** Failures that happen before the request can reach the backend. */
const CONNECT_ERRORS = new Set([
  'ECONNREFUSED',
  'ENOTFOUND',
  'EAI_AGAIN',
  'UND_ERR_CONNECT_TIMEOUT',
]);

/**
 * Additional failures that are safe to retry only for idempotent methods. For
 * POST/PATCH these can occur after the server received the request, so retrying
 * could duplicate a write.
 */
const RETRYABLE_ERRORS = new Set([
  ...CONNECT_ERRORS,
  'ECONNRESET',
  'EPIPE',
  'ETIMEDOUT',
  'UND_ERR_BODY_TIMEOUT',
  'UND_ERR_HEADERS_TIMEOUT',
  'UND_ERR_SOCKET',
]);

const IDEMPOTENT_METHODS = new Set(['GET', 'HEAD', 'OPTIONS', 'PUT', 'DELETE']);

const WITH_BODY = new Set(['POST', 'PUT', 'PATCH', 'DELETE']);

function buildUpstreamUrl(request: NextRequest, segments: string[]): URL {
  const path = segments.map((segment) => encodeURIComponent(segment)).join('/');
  const url = new URL(`${API_TARGET}/${path}`);
  url.search = request.nextUrl.search;
  return url;
}

function buildForwardHeaders(request: NextRequest): Headers {
  const headers = new Headers();
  request.headers.forEach((value, key) => {
    if (!REQUEST_HEADERS_TO_DROP.has(key.toLowerCase())) {
      headers.set(key, value);
    }
  });

  const host = request.headers.get('host');
  if (host) headers.set('x-forwarded-host', host);
  headers.set('x-forwarded-proto', request.nextUrl.protocol.replace(':', ''));
  return headers;
}

/**
 * Reads the error code from `fetch`'s cause chain. Undici throws
 * `TypeError: fetch failed` with the real socket error nested in `cause`.
 */
function errorCode(error: unknown): string | undefined {
  const seen = new Set<unknown>();
  let current: unknown = error;

  while (current && typeof current === 'object' && !seen.has(current)) {
    seen.add(current);
    const candidate = current as { code?: unknown; cause?: unknown };
    if (typeof candidate.code === 'string') return candidate.code;
    current = candidate.cause;
  }

  return undefined;
}

function isRetryable(method: string, code: string | undefined): boolean {
  if (!code) return false;
  if (IDEMPOTENT_METHODS.has(method)) return RETRYABLE_ERRORS.has(code);
  return CONNECT_ERRORS.has(code);
}

/**
 * The backend sets the refresh cookie for its own host. Through this proxy it
 * must be stored for our host, so drop `Domain` and widen `Path` to `/` (the
 * browser only ever sees `/api/proxy/...`).
 */
function normalizeSetCookie(cookie: string): string {
  const withoutDomain = cookie.replace(/;\s*domain=[^;]*/gi, '');
  if (/;\s*path=/i.test(withoutDomain)) {
    return withoutDomain.replace(/;\s*path=[^;]*/i, '; Path=/');
  }
  return `${withoutDomain}; Path=/`;
}

function buildResponseHeaders(upstream: Response): Headers {
  const headers = new Headers();
  upstream.headers.forEach((value, key) => {
    const lower = key.toLowerCase();
    if (lower === 'set-cookie') return;
    if (!RESPONSE_HEADERS_TO_DROP.has(lower)) headers.set(key, value);
  });

  const setCookies =
    typeof upstream.headers.getSetCookie === 'function'
      ? upstream.headers.getSetCookie()
      : [upstream.headers.get('set-cookie')].filter(Boolean) as string[];

  for (const cookie of setCookies) {
    headers.append('set-cookie', normalizeSetCookie(cookie));
  }

  return headers;
}

function failure(message: string, status: number): Response {
  return Response.json({ message }, { status });
}

async function proxy(request: NextRequest, segments: string[]): Promise<Response> {
  const method = request.method.toUpperCase();
  const startedAt = Date.now();

  let body: ArrayBuffer | undefined;
  if (WITH_BODY.has(method)) {
    const raw = await request.arrayBuffer();
    body = raw.byteLength > 0 ? raw : undefined;
  }

  const target = buildUpstreamUrl(request, segments);
  const headers = buildForwardHeaders(request);

  let lastCode: string | undefined;

  for (let attempt = 0; attempt < 2; attempt += 1) {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), UPSTREAM_TIMEOUT_MS);

    try {
      const upstream = await fetch(target, {
        method,
        headers,
        body,
        cache: 'no-store',
        redirect: 'manual',
        signal: controller.signal,
      });

      const payload = await upstream.arrayBuffer();
      const duration = Date.now() - startedAt;
      const empty =
        method === 'HEAD' || upstream.status === 204 || upstream.status === 304;

      if (upstream.status >= 500 || duration > 5_000) {
        console.warn(
          `[api/proxy] ${method} ${target.pathname} -> ${upstream.status} in ${duration}ms`,
        );
      }

      return new Response(empty ? null : payload, {
        status: upstream.status,
        statusText: upstream.statusText,
        headers: buildResponseHeaders(upstream),
      });
    } catch (error) {
      const code = errorCode(error);
      lastCode = code;

      // A cold start that outlasts our own limit is not a backend error; say so
      // instead of returning an unexplained 500.
      if (controller.signal.aborted) {
        console.error(
          `[api/proxy] ${method} ${target.pathname} timed out after ${UPSTREAM_TIMEOUT_MS}ms`,
        );
        return failure(
          'The server is taking too long to respond. Please try again in a moment.',
          504,
        );
      }

      const willRetry = attempt === 0 && isRetryable(method, code);
      console.error(
        `[api/proxy] ${method} ${target.pathname} failed${willRetry ? ' (retrying once)' : ''}:`,
        code ?? error,
      );

      if (!willRetry) break;
    } finally {
      clearTimeout(timeout);
    }
  }

  return failure(
    `We could not reach the API server${lastCode ? ` (${lastCode})` : ''}. Please try again.`,
    502,
  );
}

type RouteContext = { params: Promise<{ path: string[] }> };

export async function GET(request: NextRequest, context: RouteContext) {
  const { path } = await context.params;
  return proxy(request, path);
}

export async function HEAD(request: NextRequest, context: RouteContext) {
  const { path } = await context.params;
  return proxy(request, path);
}

export async function POST(request: NextRequest, context: RouteContext) {
  const { path } = await context.params;
  return proxy(request, path);
}

export async function PUT(request: NextRequest, context: RouteContext) {
  const { path } = await context.params;
  return proxy(request, path);
}

export async function PATCH(request: NextRequest, context: RouteContext) {
  const { path } = await context.params;
  return proxy(request, path);
}

export async function DELETE(request: NextRequest, context: RouteContext) {
  const { path } = await context.params;
  return proxy(request, path);
}

export async function OPTIONS(request: NextRequest, context: RouteContext) {
  const { path } = await context.params;
  return proxy(request, path);
}
