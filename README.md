# Rubik's Cube Solver — Deepening Two-Phase

![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)
![Node](https://img.shields.io/badge/node-22-green.svg)
![make.fun](https://img.shields.io/badge/make.fun-bounty-blue.svg)

A 3×3×3 Rubik's Cube solver built for the make.fun bounty
[Build the best Rubik's Cube solver](https://make.fun/bounty/rubiks-cube-solver-01-run-20261129).

## How it works

The search core is a Kociemba two-phase solver (phase 1 into the
`<U, D, R2, F2, L2, B2>` subgroup, phase 2 to solved) with full pruning
tables, ported from cubejs (MIT — see `NOTICE`).

What this entry adds on top of a first-solution solver is the driver in
`main.ts`:

1. **Pass 1** takes a first solution (≤ 22 moves) for every cube, so no
   instance is ever left unanswered.
2. **Pass 2** re-searches each cube with a fixed **node budget** —
   18,000,000 search nodes per cube — hunting strictly shorter
   solutions, and keeps the shortest one found.

The budget is counted in search nodes, never in wall-clock time, so two
executions on the same set produce byte-for-byte identical answers on
any machine speed, and the whole 10-cube set finishes well inside the
60-second wall.

On the kit's practice set this scores **658,015** against the house
two-phase baseline's **564,967**, in about 12 seconds.

## Run

```
node main.ts            # reads /input/<id>/cube.txt, writes /output/<id>/solution.txt
```

Locally, `MAKEFUN_INPUT_DIR` and `MAKEFUN_OUTPUT_DIR` override the
`/input` and `/output` mounts. No dependencies; Node 22 only.
