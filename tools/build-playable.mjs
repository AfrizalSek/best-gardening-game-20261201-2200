// build-playable.mjs — Kebun Nusantara: gabung semua modul ES jadi satu
// file HTML mandiri untuk playtest Ahmad di HP.
// Run: node tools/build-playable.mjs
import { readFileSync, writeFileSync } from 'node:fs';

const SRC = '/home/hatch/workspace/gardening-game/source/game/src/';
const OUT = '/home/hatch/workspace/goals/gardening-game-entry/files/kebun-nusantara-play.html';

const ORDER = [
  'config', 'plants', 'water', 'season', 'player', 'effects', 'audio',
  'input', 'world', 'render', 'hud', 'shots', 'main',
];

let bundled = '';
for (const name of ORDER) {
  let code = readFileSync(`${SRC}${name}.js`, 'utf8');
  code = code.split('\n')
    .filter((line) => !line.trimStart().startsWith('import '))
    .map((line) => line.replace(/^export\s+/, ''))
    .join('\n');
  bundled += `\n// ===== ${name}.js =====\n${code}\n`;
}

const html = readFileSync('/home/hatch/workspace/gardening-game/source/game/index.html', 'utf8');
const playable = html.replace(
  '<script type="module" src="./src/main.js"></script>',
  `<script>\n${bundled}\n</script>`,
);
writeFileSync(OUT, playable);
console.log(`wrote ${OUT} (${playable.length} bytes)`);
