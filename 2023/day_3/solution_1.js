const fs = require("fs");

/**
 *
 * @param {string} inp
 */
function main(inp) {
  const symbolCoordinates = [];
  const numberCoordinates = [];

  inp.split("\n").forEach((line, y) => {
    line.split("").forEach((ch, x) => {
      if (ch === ".") {
        return;
      }

      if (ch >= "0" && ch <= "9") {
        // ?
        return;
      }

      symbolCoordinates.push({ x, y });
    });
  });

  console.log(symbolCoordinates);
}

const testInp = `467..114..
...*......
..35..633.
......#...
617*......
.....+.58.
..592.....
......755.
...$.*....
.664.598..`;

const testSol = main(testInp);
console.log({ testSol });

// const realInp = fs.readFileSync("./input.txt").toString();
// const realSol = main(realInp);
// console.log({ realSol });
