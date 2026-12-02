/** @type {import('next').NextConfig} */
// Express 4 loads its own dependencies at runtime (body-parser, qs, send, ...), which the
// output tracer does not follow, so the whole express dependency tree is listed explicitly.
const EXPRESS_TREE = [
    "./node_modules/express/**/*",
    "./node_modules/accepts/**/*",
    "./node_modules/mime-types/**/*",
    "./node_modules/mime-db/**/*",
    "./node_modules/negotiator/**/*",
    "./node_modules/array-flatten/**/*",
    "./node_modules/body-parser/**/*",
    "./node_modules/bytes/**/*",
    "./node_modules/content-type/**/*",
    "./node_modules/debug/**/*",
    "./node_modules/ms/**/*",
    "./node_modules/depd/**/*",
    "./node_modules/destroy/**/*",
    "./node_modules/http-errors/**/*",
    "./node_modules/inherits/**/*",
    "./node_modules/setprototypeof/**/*",
    "./node_modules/statuses/**/*",
    "./node_modules/toidentifier/**/*",
    "./node_modules/iconv-lite/**/*",
    "./node_modules/safer-buffer/**/*",
    "./node_modules/on-finished/**/*",
    "./node_modules/ee-first/**/*",
    "./node_modules/qs/**/*",
    "./node_modules/es-define-property/**/*",
    "./node_modules/side-channel/**/*",
    "./node_modules/es-errors/**/*",
    "./node_modules/object-inspect/**/*",
    "./node_modules/side-channel-list/**/*",
    "./node_modules/side-channel-map/**/*",
    "./node_modules/call-bound/**/*",
    "./node_modules/call-bind-apply-helpers/**/*",
    "./node_modules/function-bind/**/*",
    "./node_modules/get-intrinsic/**/*",
    "./node_modules/es-object-atoms/**/*",
    "./node_modules/get-proto/**/*",
    "./node_modules/dunder-proto/**/*",
    "./node_modules/gopd/**/*",
    "./node_modules/has-symbols/**/*",
    "./node_modules/hasown/**/*",
    "./node_modules/math-intrinsics/**/*",
    "./node_modules/side-channel-weakmap/**/*",
    "./node_modules/raw-body/**/*",
    "./node_modules/unpipe/**/*",
    "./node_modules/type-is/**/*",
    "./node_modules/media-typer/**/*",
    "./node_modules/content-disposition/**/*",
    "./node_modules/safe-buffer/**/*",
    "./node_modules/cookie/**/*",
    "./node_modules/cookie-signature/**/*",
    "./node_modules/encodeurl/**/*",
    "./node_modules/escape-html/**/*",
    "./node_modules/etag/**/*",
    "./node_modules/finalhandler/**/*",
    "./node_modules/parseurl/**/*",
    "./node_modules/fresh/**/*",
    "./node_modules/merge-descriptors/**/*",
    "./node_modules/methods/**/*",
    "./node_modules/path-to-regexp/**/*",
    "./node_modules/proxy-addr/**/*",
    "./node_modules/forwarded/**/*",
    "./node_modules/ipaddr.js/**/*",
    "./node_modules/range-parser/**/*",
    "./node_modules/send/**/*",
    "./node_modules/mime/**/*",
    "./node_modules/send/node_modules/ms/**/*",
    "./node_modules/serve-static/**/*",
    "./node_modules/utils-merge/**/*",
    "./node_modules/vary/**/*"
  ];

const nextConfig = {
  // Packages the API loads at runtime: left out of the bundle and copied into the deployment.
  serverExternalPackages: ['qrcode', 'bcryptjs', 'stripe', 'express', 'light-my-request'],
  poweredByHeader: false,
  // With API_URL set (the API is hosted as its own service), /api/* is forwarded to it.
  // Without it, the API runs inside this app. Rewrites are read at build time, so set API_URL before building.
  async rewrites() {
    const api = (process.env.API_URL || '').replace(/\/$/, '');
    if (!api) return { beforeFiles: [] };
    return { beforeFiles: [{ source: '/api/:path*', destination: `${api}/api/:path*` }] };
  },
  // The API files are loaded at runtime from ./server, so they must be shipped with every route.
  outputFileTracingIncludes: {
    '/**/*': ['./server/**/*', './node_modules/light-my-request/**/*', ...EXPRESS_TREE],
  },
};
export default nextConfig;
