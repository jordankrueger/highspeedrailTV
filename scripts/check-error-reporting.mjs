// Self-check for src/lib/error-reporting.mjs: node scripts/check-error-reporting.mjs
import assert from 'node:assert/strict';
import { scrub } from '../src/lib/error-reporting.mjs';

const loc = { origin: 'https://highspeedrail.tv', pathname: '/video/x/' };
const out = scrub({ user: { ip_address: '1.2.3.4' }, request: { url: 'https://highspeedrail.tv/video/x/?email=a@b.c', headers: { Referer: 'r' } } }, loc);
assert.equal(out.user, undefined);
assert.deepEqual(out.request, { url: 'https://highspeedrail.tv/video/x/' });

const inline = scrub({ exception: { values: [{ stacktrace: { frames: [
  { filename: 'https://highspeedrail.tv/video/x/?email=a@b.c#top', abs_path: 'https://highspeedrail.tv/video/x/?t=1' },
  { filename: '/js/error-reporting.js' },
] } }] } }, loc);
const [f1, f2] = inline.exception.values[0].stacktrace.frames;
assert.equal(f1.filename, 'https://highspeedrail.tv/video/x/');
assert.equal(f1.abs_path, 'https://highspeedrail.tv/video/x/');
assert.equal(f2.filename, '/js/error-reporting.js');

const text = scrub({ message: 'see https://x.org/a?token=1 now', extra: { __serialized__: { email: 'a@b.c' } }, breadcrumbs: [{}],
  exception: { values: [{ value: 'fetch https://api.x.org/v1/u?email=a@b.c#f failed' }] } }, loc);
assert.equal(text.message, 'see https://x.org/a now');
assert.equal(text.exception.values[0].value, 'fetch https://api.x.org/v1/u failed');
assert.equal(text.extra, undefined);
assert.equal(text.breadcrumbs, undefined);

const all = scrub({ event_id: 'e1', level: 'error', contexts: { browser: {} }, tags: { a: 1 }, user: { id: 1 },
  exception: { values: [{ type: 'TypeError', value: 'x', mechanism: { type: 'onerror', handled: false, data: { secret: 1 } }, stacktrace: { frames: [{ filename: '/a.js', vars: { pw: 1 } }] } }] } }, loc);
assert.deepEqual(Object.keys(all).filter((k) => all[k] !== undefined).sort(), ['event_id', 'exception', 'level', 'request']);
assert.deepEqual(all.exception.values[0].mechanism, { type: 'onerror', handled: false });
assert.equal(all.exception.values[0].stacktrace.frames[0].vars, undefined);
console.log('error reporting checks passed');
