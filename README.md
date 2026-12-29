# Physical AI Systems — Virtual Labs

Personal learning companion for *How Physical AI Works: Inside Robots and Autonomous Systems* (PC-PA01-YT).

## Available labs

| Lab | Topic | Videos |
|---|---|---|
| [L01](https://mukeshkumarsingh-learning.github.io/physical-ai-systems-youtube/practice/L01.html) | System map | 01–05 |
| [L02](https://mukeshkumarsingh-learning.github.io/physical-ai-systems-youtube/learner/start_here.html#frame) | Frames and reach | 06–10 |
| [L03](https://mukeshkumarsingh-learning.github.io/physical-ai-systems-youtube/practice/L03.html) | Observation clock | 11–14 |
| [L04](https://mukeshkumarsingh-learning.github.io/physical-ai-systems-youtube/practice/L04.html) | Drift and fusion | 15–16 |
| [L05](https://mukeshkumarsingh-learning.github.io/physical-ai-systems-youtube/learner/start_here.html#path) | Map to path | 17–22 |
| [L06](https://mukeshkumarsingh-learning.github.io/physical-ai-systems-youtube/practice/L06.html) | Feedback | 23–28 |
| [L07](https://mukeshkumarsingh-learning.github.io/physical-ai-systems-youtube/practice/L07.html) | Message trace | 29–33 |
| [L08](https://mukeshkumarsingh-learning.github.io/physical-ai-systems-youtube/practice/L08.html) | Policy transfer | 34–38 |
| [L09](https://mukeshkumarsingh-learning.github.io/physical-ai-systems-youtube/practice/L09.html) | Test harness | 39–43 |
| [L10](https://mukeshkumarsingh-learning.github.io/physical-ai-systems-youtube/practice/L10.html) | Capstone | 44–48 |
| [Video 28 practice](https://mukeshkumarsingh-learning.github.io/physical-ai-systems-youtube/practice-yt28/trace_demo.html) | Command, reply and observation | 28 |

These are offline, fictional teaching models. The eight newer labs passed automated checks in Chromium at desktop and phone-sized windows; L02 and L05 passed a browser smoke test. They have not been checked on real phones, in other browsers, for accessibility, or with learners.

## Start learning

Predict each result before revealing it. Instructions: [labs 01 to 10](learner/LABS_01_10.md). Answers, after your attempt: [solutions](solutions/).

To work offline, download the repository ZIP, extract it and open the same files.

## Maintainer checks

With existing Python 3 and Node.js available, run from the repository root.

```sh
python tools/generate.py
python tests/verify.py
node tests/test.js
python tests/browser_labs.py
```

The checks compare mathematical and graph results, Python/JavaScript parity and deterministic generated files. They do not establish browser accessibility, real robot performance or safety. The browser tests require Playwright with Chromium.

## Scope and rights

All data are synthetic. Do not connect real equipment or enter private data. A redistribution licence has not been selected.
