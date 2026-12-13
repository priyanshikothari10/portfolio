// Run from the repository root with Node 22. AWS credentials stay in the CLI.
import { execFileSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import { readFileSync, readdirSync, writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { setTimeout as pause } from 'node:timers/promises'
import assert from 'node:assert/strict'

process.chdir(fileURLToPath(new URL('../', import.meta.url)))
const mode = process.argv[2]
assert(['build','publish','verify'].includes(mode), 'Use build, publish or verify')
const out = 'aws-site/build'
const run = (cmd, args) => execFileSync(cmd, args, { encoding:'utf8', stdio:['ignore','pipe','inherit'] }).trim()
if (mode !== 'verify') {
  console.log(run(process.execPath, ['node_modules/vite/bin/vite.js','build','--outDir',out]))
}
const read = key => readFileSync(out + '/' + key)
const assets = readdirSync(out + '/assets').map(name => 'assets/' + name)
const types = { html:'text/html; charset=utf-8', js:'text/javascript', css:'text/css', png:'image/png', pdf:'application/pdf', svg:'image/svg+xml', webp:'image/webp', jpg:'image/jpeg', woff2:'font/woff2' }
const keys = [...assets, 'Resume.pdf', 'index.html']
assert(assets.length && read('index.html').toString().includes('/assets/'))
assert(read('Resume.pdf').equals(readFileSync('public/Resume.pdf')))
for (const key of keys) {
  assert(/^(assets\/[A-Za-z0-9_.-]+|Resume.pdf|index.html)$/.test(key) && types[key.split('.').pop()], key)
}
console.log('Release files:', keys)
if (mode === 'build') process.exit(0)

const site = JSON.parse(run('terraform',['-chdir=aws-site','output','-json','site']))
assert(/^pk-portfolio-[a-z0-9-]+$/.test(site.bucket))
const aws = (...args) => run('aws',[...args,'--region',site.region,'--no-cli-pager','--output','json'])
const caller = JSON.parse(aws('sts','get-caller-identity'))
assert.equal(caller.Account, site.account, 'The CLI and Terraform accounts differ')
if (mode === 'publish') {
  for (const key of keys) {
    const cache = key.startsWith('assets/') ? 'public,max-age=31536000,immutable' : 'no-cache,max-age=0,must-revalidate'
    aws('s3','cp',out+'/'+key,'s3://'+site.bucket+'/'+key,'--only-show-errors',
        '--content-type',types[key.split('.').pop()],'--cache-control',cache)
    console.log('Uploaded', key)
  }
}
console.log('Checking', site.url)
const get = url => fetch(url, {redirect:'manual',signal:AbortSignal.timeout(20000)})
const hashes = {}
for (const key of keys) {
  const url = site.url + '/' + (key === 'index.html' ? '' : key)
  const expected = read(key)
  for (let attempt=0; ; attempt++) {
    const res = await get(url)
    if (res.ok && Buffer.from(await res.arrayBuffer()).equals(expected)) break
    if (attempt >= 5) throw new Error('Unexpected content or HTTP status for '+url+' ('+res.status+')')
    await pause(5000)
  }
  hashes[key] = createHash('sha256').update(expected).digest('hex')
}
const direct = await get('https://'+site.origin+'/index.html')
assert.equal(direct.status,403,'Expected anonymous S3 access to be denied')
const redirect = await get(site.url.replace('https:','http:')+'/')
assert([301,302,307,308].includes(redirect.status) && redirect.headers.get('location')===site.url+'/','Expected HTTPS redirect')
const etag = JSON.parse(aws('s3api','head-object','--bucket',site.bucket,'--key','index.html')).ETag.replaceAll('"','')
let audit
for (let i=0; i<12 && !audit; i++) {
  const entries = JSON.parse(aws('logs','filter-log-events','--log-group-name',site.logs,
    '--filter-pattern','"portfolio_index_uploaded"','--start-time',String(Date.now()-3600000)))
  audit = entries.events.reverse().find(e=>e.message.includes(etag))
  if (!audit) await pause(5000)
}
const report = {checkedUTC:new Date().toISOString(), url:site.url, sha256:hashes, anonymousS3:403,
  httpRedirect:redirect.status, matchingUploadLogUTC:audit ? new Date(audit.timestamp).toISOString() : null}
writeFileSync('aws-site/evidence.json',JSON.stringify(report,null,2)+'\n')
console.log(report)
if (!audit) {
  console.error('No matching upload event in the last hour. Check Lambda and CloudWatch, then retry verify.')
  process.exitCode = 1
}
