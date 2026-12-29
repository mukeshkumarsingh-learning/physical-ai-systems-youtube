# Answers: open only after your attempt

## L01
input, estimate, decision, command, observation, input, estimate, ambiguous. "Done" alone does not say whether it reports a command or a measured result.

## L02
Challenge: the point is at world (3, 5). Target (2, 1) is reachable: distance about 2.24, between 1 and 3. Geometry only.

## L03
At 240 ms: clean 40, reordered 40, missing 140, duplicate 140.

## L04
Estimates 1.1, 2.2, 3.3, 4.4; final error 0.4. Blend of 3 (variance 1) and 5 (variance 4) is 3.4. With variances swapped it is 4.6. Both assume independent, unbiased estimates.

## L05
Detour: 6 moves. Barrier: no path. Unknown wall: no path, because this toy rule does not drive through unknown cells.

## L06
Open loop with disturbance -0.1 drifts further from the target. Immediate feedback (K=1) settles near 0.8. One step late with no disturbance overshoots to 1.25, then comes back. K=3 with delay: the error grows.

## L07
The measurement at 55 ms shows the position unchanged. Ordering by arrival can put late progress after "done". With the observation lost, the outcome is unknown.

## L08
Seed 7: rules 100/100 original and 92 changed (8 unknown). Table 100 original and 72 changed (25 unsafe, 3 unknown).

## L09
"No path as length 0" fails T3. "Old data used anyway" fails T5. "Missing treated as zero" fails T6. A test that was not run cannot catch anything.

## L10
| Case | Supported answer | Evidence | Still possible / not shown |
|---|---|---|---|
| A | No fault: expected change | Map version 2, new 6-edge route, measured arrival, then done | Whether the doorway was really closed is not checked |
| B | Old or wrong input | S62 was 810 ms old at planning; limit 200 ms. The 0.4 m reading arrived after planning | Why the old reading was still in use |
| C | More than one problem | "Done" at 31 ms, before the motor driver rejected the command at 33 ms; cart at start | Why the driver was disabled |
| D | Cannot tell | No motor record, no position reading | Success or failure |
| E | More than one problem (accept "old or wrong input" if the early "done" is noted) | S65 was 610 ms old; "done" 1 ms after queuing; still at start at 1500 ms | Why the cart did not move: there is no motor record |

### Self-check score (100)
System and data boundaries 20 · correct times and calculations 20 · trace reconstruction 20 · counterexample or other explanation 20 · stated limits and unknowns 20.
Aim for 75, with none of these: claiming real hardware validation, claiming an unsupported root cause, treating a missing outcome as proof, or not saying the data is simulated. This is a self-check, not a qualification.
