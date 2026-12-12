import { execFileSync } from 'node:child_process';
import { mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const consumer = await mkdtemp(join(tmpdir(), 'floater-packed-'));
const npm = (args, cwd) => execFileSync(process.execPath, [process.env.npm_execpath, ...args], {
  cwd,
  encoding: 'utf8',
});
const run = (args) => execFileSync(process.execPath, args, { cwd: consumer, stdio: 'inherit' });

const expected = [
  'flip',
  'flipPosition',
  'arrow',
  'shift',
  'offset',
  'autoUpdate',
  'placementTypes',
  'computePosition',
  'getOffsetX',
  'getOffsetY',
  'getPosition',
  'getTopPosition',
  'getTopStartPosition',
  'getTopEndPosition',
  'getRightPosition',
  'getRightStartPosition',
  'getRightEndPosition',
  'getBottomPosition',
  'getBottomStartPosition',
  'getBottomEndPosition',
  'getLeftPosition',
  'getLeftStartPosition',
  'getLeftEndPosition',
  'getArrowPosition',
  'getTopArrowPosition',
  'getRightArrowPosition',
  'getBottomArrowPosition',
  'getLeftArrowPosition',
  'getArrowDifferenceWidth',
  'getArrowDifferenceHeight',
  'getTopElementPosition',
  'getRightElementPosition',
  'getBottomElementPosition',
  'getLeftElementPosition',
  'isVisiblePosition',
];

try {
  const packages = JSON.parse(npm(['pack', '--ignore-scripts', '--json', '--pack-destination', consumer], new URL('..', import.meta.url)));
  const archives = packages.map(({ filename }) => join(consumer, filename));
  await writeFile(join(consumer, 'package.json'), '{"private":true}\n');
  npm(['install', '--offline', '--ignore-scripts', '--no-audit', '--package-lock=false', ...archives], consumer);

  const behavior = `for (const name of ${JSON.stringify(expected)}) {
  assert.ok(name in pkg, \`Missing export: \${name}\`);
}`;
  const esm = `import assert from 'node:assert/strict';
import * as pkg from '@codemonster-ru/floater.js';
${behavior}`;
  const cjs = `const assert = require('node:assert/strict');
const pkg = require('@codemonster-ru/floater.js');
${behavior}`;
  const api = "const placement: pkg.PlacementType = 'bottom'; const compute: typeof pkg.computePosition = pkg.computePosition;";
  const esmTypes = "import * as pkg from '@codemonster-ru/floater.js'; " + api;
  const cjsTypes = "import pkg = require('@codemonster-ru/floater.js'); " + api;

  await writeFile(join(consumer, 'consumer.mjs'), esm);
  await writeFile(join(consumer, 'consumer.cjs'), cjs);
  await writeFile(join(consumer, 'consumer.mts'), esmTypes);
  await writeFile(join(consumer, 'consumer.cts'), cjsTypes);
  run(['consumer.mjs']);
  run(['consumer.cjs']);
  run([require.resolve('typescript/bin/tsc'), '--noEmit', '--strict', '--module', 'node16', 'consumer.mts', 'consumer.cts']);
} finally {
  await rm(consumer, { recursive: true, force: true });
}
