const fs = require("fs");

const maxItemsLookup = {
  red: 12,
  green: 13,
  blue: 14,
};

/**
 *
 * @param {string} inp
 */
function main(inp) {
  const games = inp.split("\n");

  let sum = 0;

  games.forEach((game) => {
    const [gameLabel, shows] = game.split(": ");
    const matches = shows.matchAll(/\d+ [a-z]+/g);
    for (match of matches) {
      const str = match[0];
      const [num, color] = str.split(" ");
      const numParsed = Number.parseInt(num, 10);
      if (numParsed > maxItemsLookup[color]) {
        return;
      }
    }

    const [, gameId] = gameLabel.split(" ");
    sum += Number.parseInt(gameId, 10);
  });

  return sum;
}

const testInp = `Game 1: 3 blue, 4 red; 1 red, 2 green, 6 blue; 2 green
Game 2: 1 blue, 2 green; 3 green, 4 blue, 1 red; 1 green, 1 blue
Game 3: 8 green, 6 blue, 20 red; 5 blue, 4 red, 13 green; 5 green, 1 red
Game 4: 1 green, 3 red, 6 blue; 3 green, 6 red; 3 green, 15 blue, 14 red
Game 5: 6 red, 1 blue, 3 green; 2 blue, 1 red, 2 green`;

const testSol = main(testInp);
console.log({ testSol });

const realInp = fs.readFileSync("./input.txt").toString();
const realSol = main(realInp);
console.log({ realSol });
