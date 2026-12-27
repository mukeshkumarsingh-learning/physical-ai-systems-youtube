# Physical AI Systems — Virtual Labs

Personal learning companion for *How Physical AI Works: Inside Robots and Autonomous Systems* (PC-PA01-YT).

## Available prototypes

| Lab | Topic |
|---|---|
| L02 | Coordinate frames and ideal reach |
| L05 | Grid search and no-path outcomes |

These are offline, fictional teaching models. The other eight planned labs are not included. This repository is a prototype and has not completed interactive browser or learner validation.

## Start learning

1. Download and extract the repository ZIP.
2. Open [learner/start_here.html](learner/start_here.html) in a browser. No server, account, paid API or robot is required.
3. Follow [learner/START_HERE.md](learner/START_HERE.md). Predict each result before revealing it.
4. Consult [solutions/ANSWERS.md](solutions/ANSWERS.md) after your attempt.

The HTML is self-contained. A plain-text route is available in the learner instructions. Python is optional for students.

## Maintainer checks

With existing Python 3 and Node.js available, run from the repository root.

```sh
python tools/generate.py
python tests/verify.py
```

The checks compare mathematical and graph results, Python/JavaScript parity and deterministic generated files. They do not establish browser accessibility, real robot performance or safety. The optional browser smoke test requires a compatible Playwright browser and is not part of the default verification.

## Scope and rights

All data are synthetic. Do not connect real equipment or enter private data. A redistribution licence has not been selected. Keep the repository private until the owner approves the licence, release contents and final verification.
