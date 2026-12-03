# Advent of Code

All of my Advent of Code solutions, organized by year in a single repo.

| Year | Progress | Language |
| ---- | -------- | -------- |
| 2020 | Days 1–13, 17 | JavaScript |
| 2021 | Days 1–8 | JavaScript |
| 2022 | Days 1–3 | JavaScript |
| 2023 | Days 1–3 | JavaScript |
| 2026 | Days 1–3 (in progress) | JavaScript |

## Layout

```
advent-of-code/
├── 2020/
├── 2021/
├── 2022/
├── 2023/
├── 2026/      # day_01, day_02, ...
├── scripts/   # aoc.cjs runner + scaffolder
├── .vscode/   # tasks, debug config, snippet
└── package.json
```

Years 2020–2023 use the original `day_N/` layout with their own per-year setup.
From 2026 on, each day is `day_NN/` containing `input.txt` and a single
`solution.js` that exports both parts.

## Running a day (2026+)

One-time setup: copy the env file and add your Advent of Code session cookie.

```bash
cp .env.example .env
# then edit .env and set AOC_SESSION=...
```

```bash
npm run aoc -- new 3       # scaffold day_03 and fetch its input
npm run aoc -- 3           # sample checks + real input, with timings
npm run aoc:watch -- 3     # rerun automatically on every save
npm run aoc -- all         # every day of the current year
npm run aoc -- --year 2025 3
```

### VS Code

- `Ctrl+Shift+B` (or `Cmd+Shift+B`) — run the day folder of the file you're editing
- `F5` — debug the current day; breakpoints in `solution.js` work
- `Tasks: Run Task` → `AoC: Watch current day` / `AoC: New day…` / `AoC: Fetch input…`
- Type `aocday` in a `solution.js` to insert the day template

Input fetching uses `AOC_SESSION` from `.env` (gitignored). Answers are still
submitted manually on [adventofcode.com](https://adventofcode.com).
