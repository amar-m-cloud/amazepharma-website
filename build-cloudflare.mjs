import {
  readFileSync,
  writeFileSync,
  cpSync,
  rmSync
} from 'node:fs';

const output = 'dist-cloudflare';

rmSync(output, { recursive: true, force: true });
cpSync('web', output, { recursive: true });

const api = readFileSync('server/api.mjs', 'utf8');

const worker = `
export default {
  async fetch(request, env) {
    const path = new URL(request.url).pathname;

    if (path === '/api/inbox') {
      return error('Admin inbox temporarily disabled.', 403);
    }

    if (path.startsWith('/api/')) {
      const headers = new Headers(request.headers);
      headers.delete('oai-authenticated-user-id');
      headers.delete('oai-authenticated-user-email');

      return api(new Request(request, { headers }), env);
    }

    const asset = await env.ASSETS.fetch(request);
    const headers = new Headers(asset.headers);
    headers.set('X-Content-Type-Options', 'nosniff');
    headers.set('Referrer-Policy', 'no-referrer');
    headers.set('Content-Security-Policy',
      "default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self' data:; object-src 'none'; base-uri 'none'; form-action 'self'; frame-ancestors 'none'");

    return new Response(asset.body, {
      status: asset.status,
      headers
    });
  }
};
`;

writeFileSync(output + '/_worker.js', api + '\n' + worker);
console.log('Cloudflare build completed successfully.');
