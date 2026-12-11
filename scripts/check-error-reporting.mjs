// Self-check for src/lib/error-reporting.mjs: node scripts/check-error-reporting.mjs
import assert from 'node:assert/strict'
import { scrub } from '../src/lib/error-reporting.mjs'

const loc = { origin: 'https://highspeedrail.tv', pathname: '/video/x/' }
const out = scrub(
  {
    user: { ip_address: '1.2.3.4' },
    request: {
      url: 'https://highspeedrail.tv/video/x/?email=a@b.c',
      headers: { Referer: 'r' },
    },
  },
  loc
)
assert.equal(out.user, undefined)
assert.deepEqual(out.request, { url: 'https://highspeedrail.tv/video/x/' })

const inline = scrub(
  {
    exception: {
      values: [
        {
          stacktrace: {
            frames: [
              {
                filename: 'https://highspeedrail.tv/video/x/?email=a@b.c#top',
                abs_path: 'https://highspeedrail.tv/video/x/?t=1',
              },
              { filename: '/js/error-reporting.js' },
            ],
          },
        },
      ],
    },
  },
  loc
)
const [f1, f2] = inline.exception.values[0].stacktrace.frames
assert.equal(f1.filename, 'https://highspeedrail.tv/video/x/')
assert.equal(f1.abs_path, 'https://highspeedrail.tv/video/x/')
assert.equal(f2.filename, '/js/error-reporting.js')
console.log('error reporting checks passed')
