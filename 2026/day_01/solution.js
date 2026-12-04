/**
 * Day 1 — 2026
 * https://adventofcode.com/2026/day/1
 */

const sample = `57
57
55
57
76
78
57
45
43
78
43
76
43
78
57
45
57
76
43
43
76`;

const expected = {
  1: 186276,
  2: 193050,
};

/**
 *
 * @param {string} input
 */
function part1(input) {
  const list = input.split('\n');

  let leaderBoard = []

  const counts = {}

  list.forEach(i => {
    if (counts[i]) {
      counts[i] += 1
    } else {
      counts[i] = 1
    }

    let shouldSort = false;

    if (leaderBoard.includes(i)) {
      shouldSort = true;
    } else {


      const leastCount = counts[leaderBoard[2]];
      if (counts[i] > leastCount || !leastCount) {
        leaderBoard.push(i);
        shouldSort = true;
      }
    }

    if (shouldSort) {
      for (let j = 0; j < leaderBoard.length - 1; j += 1) {
        let swapped = false;
        for (let k = 0; k < leaderBoard.length - j - 1; k += 1) {
          if (counts[leaderBoard[k]] < counts[leaderBoard[k + 1]]) {
            const tmp = leaderBoard[k];
            leaderBoard[k] = leaderBoard[k + 1];
            leaderBoard[k + 1] = tmp;
            swapped = true;
          }
        }
        if (!swapped) {
          break
        }
      }
    }

    leaderBoard = leaderBoard.slice(0, 3);
  })

  return leaderBoard.reduce((p, i) => p * +i, 1)
}

function part2(input) {
  const list = input.trim().split('\n');

  let leaderBoard = []

  const counts = {}

  list.forEach(i => {
    if (counts[i]) {
      counts[i] += 1
    } else {
      counts[i] = 1
    }
  });

  Object.keys(counts).forEach((val, idx) => {
    if (idx < 3) {
      leaderBoard.push(val);
    } else {
      const max = counts[leaderBoard[2]];
      if (counts[val] < max) {
        leaderBoard[2] = val
      }
    }

    for (let j = 2; j > 0; j -= 1) {
      if (counts[leaderBoard[j]] < counts[leaderBoard[j - 1]]) {
        const tmp = leaderBoard[j];
        leaderBoard[j] = leaderBoard[j - 1];
        leaderBoard[j - 1] = tmp;
      }
    }
  })

  return leaderBoard.reduce((p, i) => p * +i, 1)
}

module.exports = { sample, expected, part1, part2 };
