'use strict';

const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const root = path.resolve(__dirname, '..');
const sourceFiles = ['js/movement.js', 'js/impact.js', 'js/expression.js'];
const ids = [
  'coyote', 'buffer', 'variable-jump', 'impact-stop', 'trauma-shake',
  'squash-stretch', 'easing', 'particles', 'knockback', 'damage-flash',
  'anticipation', 'ui-pop'
];

function read(relativePath) {
  return fs.readFileSync(path.join(root, relativePath), 'utf8');
}

function loadLabs(globals = {}) {
  const FEEL = { labs: [] };
  const context = vm.createContext({ ...globals, FEEL, window: { FEEL, ...globals } });
  for (const filename of sourceFiles) {
    vm.runInContext(read(filename), context, { filename, timeout: 5000 });
  }
  return FEEL.labs;
}

module.exports = { ids, read, root, sourceFiles, loadLabs };
