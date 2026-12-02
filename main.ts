// Rubik's Cube solver entry: Kociemba two-phase search (cube.mjs / twophase.mjs, MIT — see NOTICE),
// driven differently from a plain first-solution solver: after tabulation, each cube is searched with a
// fixed NODE budget (never the clock, so two executions answer byte for byte the same). The search keeps
// every shorter solution it finds inside the budget, so answers come back several moves under a
// first-solution run. The budget is split by work: a guaranteed first pass at a small budget, then the
// remaining budget spent cube by cube in order, so the whole set stays well inside the wall.
import { mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { Cube, moveName } from './cube.mjs';
import { initTables, solve } from './twophase.mjs';

const I = process.env.MAKEFUN_INPUT_DIR ?? '/input';
const O = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// Node budgets are pure work counts: identical on every execution, on any machine speed.
const DEEP_NODES = 18_000_000; // deepening budget per cube on top of the first pass

initTables();
const ids = readdirSync(I).sort();
const cubes = ids.map((id) => {
  const cube = Cube.fromFacelets(readFileSync(join(I, id, 'cube.txt'), 'utf8').trim());
  if (cube === null) throw new Error(`${id}/cube.txt names no cube`);
  return cube;
});

// Pass 1: a solution for every cube, cheaply, so no instance is ever left unanswered.
const best = cubes.map((cube) => solve(cube, { maxLength: 22, first: true }).moves);

// Pass 2: deepen each cube in turn; solve() only returns a strictly shorter move list than it starts
// from when it finds one, and never a longer one, so a cube's answer can only improve.
for (let k = 0; k < cubes.length; k++) {
  if (best[k] === null) continue;
  const deeper = solve(cubes[k], { maxLength: best[k].length - 1, nodes: DEEP_NODES, first: false });
  if (deeper.moves !== null && deeper.moves.length < best[k].length) best[k] = deeper.moves;
}

for (let k = 0; k < ids.length; k++) {
  mkdirSync(join(O, ids[k]), { recursive: true });
  writeFileSync(join(O, ids[k], 'solution.txt'), (best[k] ?? []).map(moveName).join(' ') + '\n');
}
