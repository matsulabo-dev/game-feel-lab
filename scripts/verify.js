'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const { spawnSync } = require('node:child_process');
const { ids, read, root, sourceFiles, loadLabs } = require('./registry');
const { renderDefaults } = require('./generate-defaults');

const required = [
  'index.html', 'styles.css', 'js/app.js', ...sourceFiles, 'LICENSE',
  'README.md', 'README.ja.md', 'CONTRIBUTING.md', 'docs/defaults.md',
  'docs/screenshot.webp', 'rules/game-feel.md', '.github/workflows/ci.yml'
];
for (const file of required) {
  assert.ok(fs.statSync(path.join(root, file)).size > 0, 'Empty file: ' + file);
}

function walk(directory, accept) {
  const files = [];
  for (const entry of fs.readdirSync(directory, { withFileTypes: true })) {
    if (entry.name === '.git' || entry.name === 'node_modules') continue;
    const filename = path.join(directory, entry.name);
    if (entry.isDirectory()) files.push(...walk(filename, accept));
    else if (entry.isFile() && accept(filename)) files.push(filename);
  }
  return files;
}

const jsFiles = walk(root, filename => /\.(?:js|mjs|cjs)$/i.test(filename));
for (const filename of jsFiles) {
  const syntax = spawnSync(process.execPath, ['--check', filename], { encoding: 'utf8' });
  assert.equal(syntax.status, 0, syntax.stderr || String(syntax.error));
}

let checkedLinks = 0;
function verifyLink(filename, target) {
  if (!target || target.startsWith('#') || /^(?:[a-z][\w+.-]*:|\/\/)/i.test(target)) return;
  const pathname = decodeURIComponent(target.split(/[?#]/)[0]);
  if (!pathname) return;
  const local = pathname.startsWith('/')
    ? path.resolve(root, '.' + pathname)
    : path.resolve(path.dirname(filename), pathname);
  assert.ok(local === root || local.startsWith(root + path.sep), 'Link leaves the repo: ' + target);
  assert.ok(fs.existsSync(local), path.relative(root, filename) + ': missing ' + target);
  checkedLinks++;
}

for (const filename of walk(root, filename => /\.(?:html|md|css)$/i.test(filename))) {
  const content = fs.readFileSync(filename, 'utf8');
  const patterns = filename.endsWith('.html')
    ? [/\b(?:href|src)\s*=\s*["']([^"']+)["']/gi]
    : filename.endsWith('.css')
      ? [/url\(\s*["']?([^'")\s]+)["']?\s*\)/gi]
      : [/\]\(\s*<?([^>\s)]+)>?(?:\s+"[^"]*")?\s*\)/g, /^\s*\[[^\]]+\]:\s*<?([^>\s]+)>?/gm];
  for (const pattern of patterns) {
    for (const match of content.matchAll(pattern)) verifyLink(filename, match[1]);
  }
}

function bilingual(value, where) {
  assert.ok(Array.isArray(value) && value.length === 2 &&
    value.every(str => typeof str === 'string' && str.trim()), where + ': expected [English, Japanese]');
}

function fakeContext() {
  const noOp = () => {};
  const gradient = () => ({ addColorStop: noOp });
  const ctx = { canvas: { width: 640, height: 352 } };
  for (const method of (
    'arc arcTo beginPath bezierCurveTo clearRect clip closePath drawImage ellipse fill fillRect fillText ' +
    'lineTo moveTo quadraticCurveTo rect resetTransform restore rotate roundRect save scale setLineDash ' +
    'setTransform stroke strokeRect strokeText transform translate'
  ).split(' ')) ctx[method] = noOp;
  for (const method of ['createLinearGradient', 'createRadialGradient', 'createConicGradient']) ctx[method] = gradient;
  ctx.createPattern = () => ({ setTransform: noOp });
  ctx.measureText = str => ({ width: String(str).length * 8 });
  ctx.getLineDash = () => [];
  return ctx;
}

const document = { createElement(tag) {
  assert.equal(tag, 'canvas', 'Unexpected demo DOM dependency');
  const ctx = fakeContext();
  ctx.canvas.getContext = type => { assert.equal(type, '2d'); return ctx; };
  return ctx.canvas;
} };
const labs = loadLabs({ document });
assert.deepEqual(Array.from(labs, lab => lab.id).sort(), [...ids].sort(), 'Unexpected or missing experiment ids');

let smokeRuns = 0;
for (const lab of labs) {
  const { id } = lab;
  for (const field of ['name', 'tagline', 'note', 'test']) bilingual(lab[field], id + '.' + field);
  assert.ok(lab.params.length > 0, id + ': no sliders');
  for (const param of lab.params) {
    const where = id + '.' + param.key;
    assert.match(param.key, /^[A-Za-z][\w]*$/, where);
    bilingual(param.label, where + '.label');
    bilingual(param.why, where + '.why');
    assert.equal(typeof param.unit, 'string', where + '.unit');
    for (const field of ['value', 'min', 'max', 'step']) {
      assert.ok(Number.isFinite(param[field]), where + '.' + field);
    }
    assert.ok(param.min <= param.value && param.value <= param.max && param.min < param.max &&
      param.step > 0 && param.step <= param.max - param.min, where + ': invalid slider range');
    const steps = (param.value - param.min) / param.step;
    assert.ok(Math.abs(steps - Math.round(steps)) < 1e-7, where + ': default not reachable in slider');
  }
  assert.equal(new Set(lab.params.map(p => p.key)).size, lab.params.length, id + ': duplicate slider keys');
  assert.ok(lab.controls.length > 0, id + ': missing controls');
  for (const control of lab.controls) {
    assert.equal(typeof control.key, 'string', id + ': invalid control key');
    bilingual(control.label, id + '.' + control.key);
  }

  for (const setting of ['min', 'value', 'max']) {
    const params = Object.fromEntries(lab.params.map(p => [p.key, p[setting]]));
    const code = typeof lab.snippet === 'function' ? lab.snippet(params) : lab.snippet;
    assert.ok(typeof code === 'string' && code.trim(), id + ': missing reusable snippet');
    new vm.Script(code, { filename: id + '-snippet-' + setting + '.js' });
    for (const [enabled, reduced] of [[true, false], [false, false], [true, true]]) {
      const demo = lab.create();
      const ctx = fakeContext();
      const keys = Array.from(lab.controls, control => control.key);
      for (let tick = 0; tick < 180; tick++) {
        const phase = tick % 60;
        const key = keys[Math.floor(tick / 60) % keys.length];
        const input = {
          held: new Set(phase >= 3 && phase < 16 ? [key] : []),
          pressed: new Set(phase === 3 ? [key] : []),
          released: new Set(phase === 16 ? [key] : []),
          reduced
        };
        try {
          demo.step(1 / 120, input, params, enabled);
          if (tick % 3 === 0) demo.draw(ctx, 640, 352, params, enabled);
        } catch (error) {
          throw new Error(id + ' failed at ' + setting + ' / ' + enabled + ' / ' + reduced +
            ' on step ' + tick, { cause: error });
        }
      }
      smokeRuns++;
    }
  }
}

assert.equal(read('docs/defaults.md'), renderDefaults(labs),
  'Defaults docs are out of sync; run node scripts/generate-defaults.js');

console.log('Verified ' + labs.length + ' labs, ' + smokeRuns + ' smoke scenarios, ' +
  jsFiles.length + ' JavaScript files and ' + checkedLinks + ' local links.');
