/**
 * Day 2 — 2026
 * https://adventofcode.com/2026/day/2
 */

const sample = `roygbvroygbvroygbv`;

const expected = {
  1: 23,
  2: 103,
};

const colorMap = {
  r: 1,
  o: 2,
  y: 3,
  g: 4,
  b: 5,
  v: 6,
};
const LEN = 6;

/**
 *
 * @param {string} input
 * @returns
 */
function part1(input) {
  const colors = input.trim().split('');

  let start = 'r';
  let distance = 0;

  colors.forEach(next => {
    const nextDist = ((LEN - colorMap[start]) + colorMap[next]) % LEN;
    distance += nextDist === 0 ? LEN : nextDist;
    start = next;
  })

  return distance;
}

/**
 *
 * @param {string} input
 * @returns
 */
function part2(input) {
  const colors = input.trim();

  // formula :
  // (6 * r-count) + - 1 (skip to v) + (6* v-count) -1 (skip to b) + (6 * b-count) -1 + (6 * g-count) -1 + (6 * y-count) -1 (6 * 0-count)
  // simplifes to 6 * (r-count + v-count + b-count + g-count + y-count + 0-count) - 5
  // simplified to 6 * (input-count)  - 5
  // assuming all colors exists in the input
  // this still handles colors missing in between
  // but we need to know the last color in the sequence for a more general solution

  return 6 * colors.length - 5;
}

module.exports = { sample, expected, part1, part2 };
