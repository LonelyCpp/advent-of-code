#!/usr/bin/env node
'use strict';

const fs = require('fs');
const path = require('path');
const { spawn } = require('child_process');

const ROOT = path.resolve(__dirname, '..');
const USER_AGENT = 'github.com/LonelyCpp/advent-of-code (ananthu.kanive6@gmail.com)';
const PLACEHOLDER = 'PASTE SAMPLE INPUT HERE';

const color = process.stdout.isTTY && !process.env.NO_COLOR;
const paint = (code) => (value) => (color ? `\x1b[${code}m${value}\x1b[0m` : String(value));
const green = paint('32');
const red = paint('31');
const yellow = paint('33');
const dim = paint('2');
const bold = paint('1');

const rel = (target) => path.relative(ROOT, target) || '.';

function loadEnv() {
  const envPath = path.join(ROOT, '.env');
  if (!fs.existsSync(envPath)) return;

  for (const line of fs.readFileSync(envPath, 'utf8').split('\n')) {
    const match = line.match(/^\s*([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*)\s*$/);
    if (!match) continue;

    let value = match[2].trim();
    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1);
    }

    if (process.env[match[1]] === undefined) process.env[match[1]] = value;
  }
}

function parseArgs(argv) {
  const opts = { command: 'run', targets: [], year: null, force: false, help: false };
  const positional = [];

  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === '--year') {
      opts.year = Number(argv[i + 1]);
      i += 1;
    } else if (arg === '--force') {
      opts.force = true;
    } else if (arg === '-h' || arg === '--help') {
      opts.help = true;
    } else {
      positional.push(arg);
    }
  }

  const commands = ['new', 'run', 'fetch', 'watch', 'all'];
  if (positional.length > 0 && commands.includes(positional[0])) {
    opts.command = positional.shift();
  }
  opts.targets = positional;

  return opts;
}

function resolveYear(explicit) {
  if (Number.isInteger(explicit) && explicit > 2000) return explicit;
  return new Date().getFullYear();
}

function listDays(year) {
  const dir = path.join(ROOT, String(year));
  if (!fs.existsSync(dir)) return [];

  return fs
    .readdirSync(dir, { withFileTypes: true })
    .filter((entry) => entry.isDirectory() && /^day_\d+$/.test(entry.name))
    .map((entry) => Number(entry.name.match(/^day_(\d+)$/)[1]))
    .sort((a, b) => a - b);
}

function findDayDir(year, day) {
  const dir = path.join(ROOT, String(year));
  if (!fs.existsSync(dir)) return null;

  const pattern = new RegExp(`^day_0*${day}$`);
  const match = fs
    .readdirSync(dir, { withFileTypes: true })
    .find((entry) => entry.isDirectory() && pattern.test(entry.name));

  return match ? path.join(dir, match.name) : null;
}

function resolveTarget(raw, fallbackYear) {
  if (/^\d+$/.test(raw)) {
    const day = Number(raw);
    if (day < 1 || day > 25) return null;
    return { year: fallbackYear, day };
  }

  const parts = path.resolve(process.cwd(), raw).split(path.sep);
  const index = parts.findIndex((part) => /^day_\d+$/.test(part));
  if (index === -1) return null;

  const day = Number(parts[index].match(/\d+/)[0]);
  const parent = parts[index - 1];
  const year = /^\d{4}$/.test(parent || '') ? Number(parent) : fallbackYear;

  return { year, day };
}

function dayTemplate(year, day) {
  return `/**
 * Day ${day} — ${year}
 * https://adventofcode.com/${year}/day/${day}
 */

const sample = \`${PLACEHOLDER}\`;

const expected = {
  1: null,
  2: null,
};

function part1(input) {
  return null;
}

function part2(input) {
  return null;
}

module.exports = { sample, expected, part1, part2 };
`;
}

function scaffoldDay(year, day, { quiet = false } = {}) {
  const dir = path.join(ROOT, String(year), `day_${String(day).padStart(2, '0')}`);

  if (fs.existsSync(dir)) {
    if (!quiet) console.log(`${dim('exists')}   ${rel(dir)}`);
    return dir;
  }

  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, 'solution.js'), dayTemplate(year, day));
  console.log(`${green('created')}  ${rel(dir)}/solution.js`);
  return dir;
}

async function fetchInput(year, day, force = false) {
  const dir = scaffoldDay(year, day, { quiet: true });
  const file = path.join(dir, 'input.txt');

  if (!force && fs.existsSync(file) && fs.statSync(file).size > 0) {
    console.log(`${dim('skip')}     ${rel(file)} already exists`);
    return true;
  }

  const session = (process.env.AOC_SESSION || '')
    .trim()
    .replace(/^session=/, '')
    .trim();

  if (!session) {
    console.log(`${yellow('no session')}  set AOC_SESSION in .env (see .env.example)`);
    return false;
  }

  const url = `https://adventofcode.com/${year}/day/${day}/input`;
  let response;

  try {
    response = await fetch(url, {
      headers: {
        Cookie: `session=${session}`,
        'User-Agent': USER_AGENT,
      },
    });
  } catch (error) {
    console.log(`${red('error')}    network: ${error.message}`);
    return false;
  }

  if (!response.ok) {
    const hint =
      response.status === 400
        ? 'puzzle may not be unlocked yet, or the session cookie is invalid'
        : response.status === 404
          ? 'no puzzle found for that year/day'
          : 'unexpected response';
    console.log(`${red('error')}    HTTP ${response.status} — ${hint}`);
    return false;
  }

  const contentType = response.headers.get('content-type') || '';
  const body = await response.text();

  if (!contentType.includes('text/plain') || body.trimStart().startsWith('<')) {
    console.log(
      `${red('error')}    got a login page instead of input — AOC_SESSION is probably invalid/expired`,
    );
    return false;
  }

  fs.writeFileSync(file, body.endsWith('\n') ? body : `${body}\n`);
  console.log(`${green('fetched')}  ${rel(file)} (${body.length} bytes)`);
  return true;
}

function loadDay(year, day) {
  const dir = findDayDir(year, day);
  if (!dir) return null;

  const solutionPath = path.join(dir, 'solution.js');
  if (!fs.existsSync(solutionPath)) {
    throw new Error(`missing ${rel(solutionPath)}`);
  }

  return { dir, solution: require(solutionPath) };
}

function runCase(solution, input, kind, expected) {
  let ok = true;

  for (const part of [1, 2]) {
    const fn = solution[`part${part}`];
    if (typeof fn !== 'function') continue;

    const label = `${kind.padEnd(6)} part ${part}`;
    const start = performance.now();
    let value;

    try {
      value = fn(input);
    } catch (error) {
      console.log(`  ${label}  ${red('threw')}: ${error.message}`);
      ok = false;
      continue;
    }

    const ms = (performance.now() - start).toFixed(2);
    const shown = value === undefined ? dim('undefined') : String(value);
    let status = dim(`${ms} ms`);

    if (kind === 'sample' && expected && expected[part] != null) {
      const pass = String(value) === String(expected[part]);
      status = `${pass ? green('✓') : red(`✗ expected ${expected[part]}`)} ${dim(`${ms} ms`)}`;
      if (!pass) ok = false;
    }

    console.log(`  ${label}  ${shown}  ${status}`);
  }

  return ok;
}

function runDay(year, day) {
  let found;

  try {
    found = loadDay(year, day);
  } catch (error) {
    console.log(`${red('error')}    ${error.message}`);
    return false;
  }

  if (!found) {
    console.log(
      `${red('error')}    day ${day} not found in ${year} — run: npm run aoc -- new ${day}`,
    );
    return false;
  }

  const { dir, solution } = found;
  console.log(`\n${bold(`day ${String(day).padStart(2, '0')}`)} ${dim(`(${rel(dir)})`)}`);

  let ok = true;

  const sample = typeof solution.sample === 'string' ? solution.sample : '';
  if (sample && !sample.includes(PLACEHOLDER)) {
    ok = runCase(solution, sample, 'sample', solution.expected) && ok;
  } else {
    console.log(`  ${dim('sample  skipped — paste the puzzle example into solution.js')}`);
  }

  const inputPath = path.join(dir, 'input.txt');
  if (!fs.existsSync(inputPath) || fs.statSync(inputPath).size === 0) {
    console.log(`  ${yellow('input')}   input.txt missing — run: npm run aoc -- fetch ${day}`);
    return ok;
  }

  ok = runCase(solution, fs.readFileSync(inputPath, 'utf8'), 'input', null) && ok;

  return ok;
}

function watchDay(year, day) {
  const dir = findDayDir(year, day);

  if (!dir) {
    console.log(
      `${red('error')}    day ${day} not found in ${year} — run: npm run aoc -- new ${day}`,
    );
    return 1;
  }

  console.log(dim(`watching ${rel(dir)} — Ctrl+C to stop`));

  const child = spawn(
    process.execPath,
    [`--watch-path=${dir}`, __filename, 'run', path.join(dir, 'solution.js')],
    { stdio: 'inherit' },
  );

  child.on('exit', (code) => process.exit(code === null ? 0 : code));
  return null;
}

function printHelp() {
  console.log(`
${bold('Advent of Code runner')}

  npm run aoc -- new 3            scaffold day_03 and fetch its input
  npm run aoc -- new 1 2 3        scaffold several days
  npm run aoc -- fetch 3          (re)download input.txt for day 3
  npm run aoc -- run 3            run sample checks + real input
  npm run aoc -- 3                same as above
  npm run aoc -- watch 3          rerun on every save in day_03
  npm run aoc -- all              run every day of the current year

  --year 2026                     target another year
  --force                         overwrite existing input.txt

In VS Code, run the "AoC: Run current day" task (Ctrl+Shift+B) or press F5
while any file inside a day folder is open.
`);
}

async function main() {
  loadEnv();

  const opts = parseArgs(process.argv.slice(2));
  if (opts.help) {
    printHelp();
    return 0;
  }

  const year = resolveYear(opts.year);

  if (opts.command === 'new') {
    if (opts.targets.length === 0) {
      console.log(`${red('error')}    usage: npm run aoc -- new <day...>`);
      return 1;
    }

    const hasSession = Boolean((process.env.AOC_SESSION || '').trim());
    const targets = opts.targets.map((target) => resolveTarget(target, year)).filter(Boolean);

    for (const target of targets) {
      scaffoldDay(target.year, target.day);
      if (hasSession) await fetchInput(target.year, target.day);
    }

    if (!hasSession) {
      console.log(
        `${yellow('next')}     add AOC_SESSION to .env, then: npm run aoc -- fetch ${targets
          .map((target) => target.day)
          .join(' ')}`,
      );
    }

    return targets.length === opts.targets.length ? 0 : 1;
  }

  if (opts.command === 'fetch') {
    if (opts.targets.length === 0) {
      console.log(`${red('error')}    usage: npm run aoc -- fetch <day...>`);
      return 1;
    }

    let ok = true;
    for (const raw of opts.targets) {
      const target = resolveTarget(raw, year);
      if (!target) {
        console.log(`${red('error')}    invalid day: ${raw}`);
        ok = false;
        continue;
      }
      ok = (await fetchInput(target.year, target.day, opts.force)) && ok;
    }
    return ok ? 0 : 1;
  }

  if (opts.command === 'all') {
    const days = listDays(year);
    if (days.length === 0) {
      console.log(`${red('error')}    no days found in ${year}`);
      return 1;
    }

    let ok = true;
    for (const day of days) ok = runDay(year, day) && ok;
    return ok ? 0 : 1;
  }

  let day;
  if (opts.targets.length > 0) {
    const target = resolveTarget(opts.targets[0], year);
    if (!target) {
      console.log(`${red('error')}    invalid target: ${opts.targets[0]}`);
      return 1;
    }
    day = target.day;
    if (target.year !== year) {
      return runCommandInYear(target.year, opts.command, target.day);
    }
  } else {
    const days = listDays(year);
    if (days.length === 0) {
      console.log(`${red('error')}    no days found in ${year} — run: npm run aoc -- new 1`);
      return 1;
    }
    day = days[days.length - 1];
  }

  return runCommandInYear(year, opts.command, day);
}

function runCommandInYear(year, command, day) {
  if (command === 'watch') return watchDay(year, day);
  return runDay(year, day) ? 0 : 1;
}

main()
  .then((code) => {
    if (code !== null) process.exit(code);
  })
  .catch((error) => {
    console.error(`${red('fatal')}     ${error.stack || error.message}`);
    process.exit(1);
  });
