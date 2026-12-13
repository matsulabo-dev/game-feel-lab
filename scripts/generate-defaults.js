'use strict';

const fs = require('node:fs');
const path = require('node:path');
const { ids, loadLabs, root } = require('./registry');

const filename = path.join(root, 'docs/defaults.md');

function cell(value) {
  return String(value).replaceAll('|', '\\|').replace(/\r?\n/g, ' ');
}

function renderDefaults(labs) {
  const byId = new Map(labs.map(lab => [lab.id, lab]));
  const lines = [
    '# Recommended starting points / 推奨初期値', '',
    'These values match the lab sliders. They are tuning hypotheses, not benchmarks or universal targets.',
    'Time in **ms** means elapsed milliseconds; **px** means logical game pixels before display scaling.',
    'A value without a physical unit is a count or ratio, as noted in the control.', '',
    '以下は実験のスライダーの初期値です。汎用の正解ではありません。ms は経過ミリ秒、px は表示拡大前の論理ピクセルです。',
    '単位のない値は、コントロールの説明に従い個数や比率として扱います。', '',
    '| Experiment / 実験 | Parameter / 項目 | Default / 初期値 | Why / 根拠 |',
    '| --- | --- | --- | --- |'
  ];
  for (const id of ids) {
    const lab = byId.get(id);
    if (!lab) throw new Error('Missing experiment: ' + id);
    for (const param of lab.params) {
      lines.push('| ' + [
        lab.name.join(' / '),
        param.label.join(' / '),
        [param.value, param.unit].filter(value => value !== '').join(' '),
        param.why.map(cell).join('<br>')
      ].map((value, i) => i === 3 ? value : cell(value)).join(' | ') + ' |');
    }
  }
  lines.push('', 'Generated from the registry with `node scripts/generate-defaults.js`.', '');
  return lines.join('\n');
}

if (require.main === module) {
  fs.writeFileSync(filename, renderDefaults(loadLabs()));
  console.log('Wrote docs/defaults.md');
}

module.exports = { renderDefaults };
