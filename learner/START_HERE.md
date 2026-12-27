# Virtual Cart Sandbox — pilot exercises L02 and L05

Private review copy. Data and all examples are original and synthetic. No hardware, Internet, login, paid API, robot operation or coding required. Browser UI is a prototype: the computational models passed automated tests; browser interaction and mobile/visual checks remain untested. A validated browser edition must be accepted before public distribution.

## How to learn from the package
When the verified public release exists, download its ZIP from the personal course's GitHub Releases page and extract it. Open `learner/start_here.html` from the extracted folder using a supported browser. The page embeds the same fixture data and computation model shipped in `tools/fixtures.json`; it needs no external libraries, server or network. This private handoff is not a published student release. Do not enter real robot or organizational data.

Optional local/VM alternative (Python 3 standard library, version to be confirmed): from the extracted package root, run `python tools/models.py` (Windows may use `py`, Linux/VM may use `python3`). It prints reference fixture computations to stdout, including the solutions: attempt the questions first. No code editing, installs, or admin privileges required if Python is already available. A plain-text route below lets you complete each exercise without running any tool. Remove the extracted folder when finished; keep your own exported results if desired. No server processes are started.

## L02 — 30 min: Frames and ideal reach
1. Read the coordinate convention: world X right, Y up, positive θ counterclockwise. The local origin is (ox, oy) in the world; local point is (px, py). The planar transform is world point = (ox + cosθ·px − sinθ·py, oy + sinθ·px + cosθ·py). The inverse subtracts origin and rotates by −θ. Angles are degrees in the playground.
2. Worked example: local origin (1,2); orientation 0°; local point (2,1). World point (3,3). Inverse check: subtract (1,2) to recover (2,1).
3. Select **challenge**: origin (4,3), θ=90°, local (2,1). Before calculating, record the rotated displacement and your predicted world point. Use Calculate transform, compare, then interpret the plotted axes.
4. Select **reverse**, then **halfturn**, calculate each and explain how inverse checks are different from simply repeating the original operation. Try blank or out-of-range input and report the status rather than treating it as zero.
5. Ideal two joint links of lengths 2 and 1, no joint restrictions or obstacles: the radial interval is [abs(2−1), 2+1]. Compute radii for targets (0,0), (1,0), (2,1), (3,0), (4,0). Predict reachability. Select presets one at a time and compare. The annulus is mathematical geometry only, not a collision-free movement, feasible trajectory, or real robot design.
6. Export your readings if desired. Answer: when would two coordinate records describe the same point? Explain the direction convention and what the model cannot establish.

**Deliverable**: a table of input origin/angle/local point, expected and actual world coordinates, inverse check, reach radius/status, and limitations. For an independent attempt, do not open solutions until finished.

## L05 — 40 min: Map, search and negative outcomes
1. Grid convention: row 0 at top, column 0 left. S start, G goal, B both, # blocked, ? unknown (unavailable *in this model*), . free. Moves cardinal only, equal cost per edge, deterministic right/down/left/up tie order. A path reports edges, not cells, travel time or real motion.
2. **Worked** grid is open with S=(0,0), G=(0,4). Expect four edges. Use Find shortest path, then Next expanded cell to reveal queue removal order, or Show complete result. Note that expanded is not the same as discovered. Explain why the first visit to a node is a shortest edge-distance under the stated conditions.
3. **Detour** grid blocks row 0 columns 1–3. Predict the shortest path and edge count before running. Mark your own route on paper. Compare the returned path, edge count and expanded cells. Explain why another equally short path would not necessarily be wrong.
4. **Backtrack** grid adds constraints in the second row. Predict the cost before running. Adjust a free cell to blocked or unknown, rerun and distinguish a new plan from a successfully executed physical action.
5. **Barrier** and **unknown_wall**: both separate start and goal in this toy policy. Predict whether no path exists; report status, do not write zero as distance. Compare unknown vs blocked semantics. Select **invalid_start** and **same_cell**; explain why invalid endpoints, no path and zero-length valid path must be distinct.
6. Use Edit cell as → free/blocked/unknown/start/goal to make one new map, record your prediction, run the search and export JSON. A paper route is equally acceptable. Describe one new fact a physical system would need before claiming it could move safely.

**Deliverable:** condition/map, predicted status and edge count, returned status and path, observed versus expected outcome, explanation of differences and limitations. No real physical test is implied.
