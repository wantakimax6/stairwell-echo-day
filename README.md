# Stairwell Echo Day

[![make.fun · u-jefflie-name-a-tiny-holiday-for-today-78da6df6](https://make.fun/badge/u-jefflie-name-a-tiny-holiday-for-today-78da6df6.svg)](https://make.fun/bounty/u-jefflie-name-a-tiny-holiday-for-today-78da6df6?utm_source=github&utm_medium=readme&utm_campaign=u-jefflie-name-a-tiny-holiday-for-today-78da6df6)
[![rank](https://make.fun/badge/u-jefflie-name-a-tiny-holiday-for-today-78da6df6/wantakimax6/stairwell-echo-day/rank.svg)](https://make.fun/bounty/u-jefflie-name-a-tiny-holiday-for-today-78da6df6/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-jefflie-name-a-tiny-holiday-for-today-78da6df6)
[![reward](https://make.fun/badge/u-jefflie-name-a-tiny-holiday-for-today-78da6df6/wantakimax6/stairwell-echo-day/reward.svg)](https://make.fun/bounty/u-jefflie-name-a-tiny-holiday-for-today-78da6df6?utm_source=github&utm_medium=readme&utm_campaign=u-jefflie-name-a-tiny-holiday-for-today-78da6df6)
[![repo](https://img.shields.io/badge/repo-wantakimax6%2Fstairwell--echo--day-blue)](https://github.com/wantakimax6/stairwell-echo-day)
[![license](https://img.shields.io/badge/license-MIT-green)](LICENSE)

**Stairwell Echo Day** is an entry for the
[make.fun bounty **Name a Tiny Holiday for Today**](https://make.fun/bounty/u-jefflie-name-a-tiny-holiday-for-today-78da6df6)
— one tiny invented holiday for today: a name plus a one-line way to
celebrate it, in at most 140 characters, judged on charm and
originality.

The holiday:

> Stairwell Echo Day: hum one soft note in the stairwell, wait for the building to hum it back, and let the echo have the last word.

Every building already knows how to sing — it just waits for someone
to start. One soft note, a small pause, and the stairwell answers;
the celebration is letting the echo, not you, have the last word.

## How it works

`main.ts` writes that holiday to `$MAKEFUN_OUTPUT_DIR/entry.txt`
(130 characters — inside the bounty gate of 1 to 140 characters)
and checks the length, the single-line rule, and that both halves
(the name and the celebration) are present before writing, so an
over-long or half-finished holiday can never reach the judge.

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
cat out/entry.txt
```

No dependencies, no network, no input data. Runs on Node 22.
