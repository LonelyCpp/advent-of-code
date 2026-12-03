const fs = require("fs");

/**
 * @param {string} input
 */
function main(input) {
  const lines = input.split("\n");
  let sum = 0;

  lines.forEach((line) => {
    const stripped = line.replace(/[^0-9]/g, "");
    const numStr = stripped[0] + stripped.slice(-1);
    sum += Number.parseInt(numStr);
  });

  return sum;
}

const testInput = `1abc2
pqr3stu8vwx
a1b2c3d4e5f
treb7uchet`;

const testSol = main(testInput);
console.log({ testSol });

const realInp = fs.readFileSync("./input.txt").toString();
const realSol = main(realInp);
console.log({ realSol });
