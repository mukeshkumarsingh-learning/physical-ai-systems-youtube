# Physical AI Systems — Virtual Labs

Personal learning companion for *How Physical AI Works: Inside Robots and Autonomous Systems* (PC-PA01-YT).

## Available prototypes

| Lab | Topic |
|---|---|
| L02 | Coordinate frames and ideal reach |
| L05 | Grid search and no-path outcomes |
| Video 28 practice | Command, reply and observation |

These are offline, fictional teaching models. The other eight planned labs are not included. This repository is a prototype and has not completed interactive browser or learner validation.

## Start learning

Open in your browser. Predict each result before revealing it.

- [Video 07: coordinate frames (L02)](https://mukeshkumarsingh-learning.github.io/physical-ai-systems-youtube/learner/start_here.html#frame), choose **challenge**
- [Video 20: path search (L05)](https://mukeshkumarsingh-learning.github.io/physical-ai-systems-youtube/learner/start_here.html#path), choose **detour**
- [Video 28: command, reply and result](https://mukeshkumarsingh-learning.github.io/physical-ai-systems-youtube/practice-yt28/trace_demo.html)

Step-by-step instructions for L02 and L05: [learner/START_HERE.md](learner/START_HERE.md). Answers, after your attempt: [solutions](solutions/).

To work offline, download the repository ZIP, extract it and open the same files.

## Maintainer checks

With existing Python 3 and Node.js available, run from the repository root.

```sh
python tools/generate.py
python tests/verify.py
```

The checks compare mathematical and graph results, Python/JavaScript parity and deterministic generated files. They do not establish browser accessibility, real robot performance or safety. The optional browser smoke test requires a compatible Playwright browser and is not part of the default verification.

## Scope and rights

All data are synthetic. Do not connect real equipment or enter private data. A redistribution licence has not been selected.
