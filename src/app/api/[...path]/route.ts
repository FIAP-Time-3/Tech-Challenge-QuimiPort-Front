import { NextRequest } from 'next/server';

export const dynamic = 'force-dynamic';

const hopByHopRequestHeaders = new Set([
  'host',
  'connection',
  'keep-alive',
  'proxy-authenticate',
  'proxy-authorization',
  'te',
  'trailer',
  'transfer-encoding',
  'upgrade',
]);

const hopByHopResponseHeaders = new Set([
  'connection',
  'keep-alive',
  'proxy-authenticate',
  'proxy-authorization',
  'te',
  'trailer',
  'transfer-encoding',
  'upgrade',
  'content-encoding',
  'content-length',
]);

const nullBodyStatuses = new Set([101, 204, 205, 304]);

async function proxyRequest(
  request: NextRequest,
  context: { params: Promise<{ path: string[] }> },
): Promise<Response> {
  const upstream = (
    process.env.API_UPSTREAM || 'http://localhost:3010'
  ).replace(/\/+$/, '');
  const { path } = await context.params;
  const targetUrl = new URL(`${upstream}/api/${path.join('/')}`);
  targetUrl.search = request.nextUrl.search;

  const headers = new Headers();
  request.headers.forEach((value, key) => {
    if (!hopByHopRequestHeaders.has(key.toLowerCase())) {
      headers.set(key, value);
    }
  });
  headers.set('accept-encoding', 'identity');

  const init: RequestInit & { duplex?: 'half' } = {
    method: request.method,
    headers,
    redirect: 'manual',
  };

  if (
    request.method !== 'GET' &&
    request.method !== 'HEAD' &&
    request.body !== null
  ) {
    init.body = request.body;
    init.duplex = 'half';
  }

  try {
    const upstreamResponse = await fetch(targetUrl, init);
    const responseHeaders = new Headers();
    upstreamResponse.headers.forEach((value, key) => {
      if (!hopByHopResponseHeaders.has(key.toLowerCase())) {
        responseHeaders.append(key, value);
      }
    });

    const body = nullBodyStatuses.has(upstreamResponse.status)
      ? null
      : upstreamResponse.body;

    return new Response(body, {
      status: upstreamResponse.status,
      statusText: upstreamResponse.statusText,
      headers: responseHeaders,
    });
  } catch {
    return Response.json(
      { message: 'Não foi possível conectar ao serviço da API.' },
      { status: 502 },
    );
  }
}

export const GET = proxyRequest;
export const POST = proxyRequest;
export const PUT = proxyRequest;
export const PATCH = proxyRequest;
export const DELETE = proxyRequest;
export const HEAD = proxyRequest;
export const OPTIONS = proxyRequest;
