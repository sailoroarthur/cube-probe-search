// SPDX-License-Identifier: GPL-3.0-or-later
import { mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import min2phase from "./vendor/min2phase.cjs";

const faces = "URFDLB";
const normals = [[0,1,0],[1,0,0],[0,0,1],[0,-1,0],[-1,0,0],[0,0,-1]];
const right = [[1,0,0],[0,0,-1],[1,0,0],[1,0,0],[0,0,1],[-1,0,0]];
const down = [[0,0,1],[0,-1,0],[0,-1,0],[0,0,-1],[0,-1,0],[0,-1,0]];
const stickers = Array.from({length:54}, (_, i) => {
  const face = Math.floor(i / 9), row = Math.floor(i % 9 / 3) - 1, col = i % 3 - 1;
  return [normals[face].map((v, j) => v + row * down[face][j] + col * right[face][j]), normals[face]];
});
const labels = new Map(stickers.map((s,i) => [s.join(),i]));
const dot = (a,b) => a.reduce((sum,v,i) => sum + v * b[i], 0);
function clockwise(vec, axis) {
  return axis.map((v,i) => v * dot(vec,axis) + vec[(i+1)%3]*axis[(i+2)%3] - vec[(i+2)%3]*axis[(i+1)%3]);
}
const firstTurns = [];
for (const [face,axis] of normals.entries()) {
  const dest = stickers.map(([p,n],i) => dot(p,axis) === 1 ?
    labels.get([clockwise(p,axis),clockwise(n,axis)].join()) : i);
  let indices = stickers.map((_,i) => i);
  for (const suffix of ["","2","'"]) {
    indices = indices.map(i => dest[i]);
    const inverse = new Array(54);
    indices.forEach((to,from) => {inverse[to] = from;});
    firstTurns.push({move:faces[face]+suffix, inverse});
  }
}

const amounts = ["", "2", "'"];
function combine(first, tail) {
  const moves = tail.trim().split(/\s+/).filter(Boolean);
  if (!first) return moves;
  if (moves[0]?.[0] !== first[0]) return [first,...moves];
  const sum = (2 + amounts.indexOf(first.slice(1)) + amounts.indexOf(moves[0].slice(1))) % 4;
  return sum ? [first[0]+amounts[sum-1], ...moves.slice(1)] : moves.slice(1);
}
function solve(state) {
  const bestDirect = new min2phase.Search().solution(state, 21, 9000, 9000, 0);
  if (bestDirect.startsWith("Error")) throw new Error(bestDirect);
  let best = combine("",bestDirect);
  for (const {move,inverse} of firstTurns) {
    const shifted = inverse.map(index => state[index]).join("");
    const tail = new min2phase.Search().solution(shifted, 21, 2100, 2100, 0);
    if (tail.startsWith("Error")) continue;
    const candidate = combine(move,tail);
    if (candidate.length < best.length) best = candidate;
  }
  // Two outside moves can expose a shorter two-phase decomposition.
  // Spend this second pass only on longer incumbents.
  if (best.length >= 17) {
    for (const a of firstTurns) {
      const shifted = a.inverse.map(i => state[i]).join("");
      for (const b of firstTurns) {
        if (a.move[0] === b.move[0]) continue;
        const twice = b.inverse.map(i => shifted[i]).join("");
        const tail = new min2phase.Search().solution(twice, 21, 42, 42, 0);
        if (tail.startsWith("Error")) continue;
        const candidate = combine(a.move, combine(b.move, tail).join(" "));
        if (candidate.length < best.length) best = candidate;
      }
    }
  }
  return best.join(" ");
}

const [input = "/input",output = "/output"] = process.argv.slice(2);
min2phase.initFull();
for (const id of readdirSync(input).sort()) {
  const state = readFileSync(join(input,id,"cube.txt"),"utf8").trim();
  const sequence = solve(state);
  mkdirSync(join(output,id),{recursive:true});
  writeFileSync(join(output,id,"solution.txt"),sequence+"\n");
}
