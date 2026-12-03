# rung-rush

[![make.fun · u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![rank](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/alvian166/rung-rush/rank.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![reward](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/alvian166/rung-rush/reward.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)

**Rung Rush** is a word-ladder climbing game. Turn the start word into the target word, one letter per rung — every rung a real word, every letter that already matches the target glowing gold, so you always see your progress. A wrong word cracks the rung; three cracks end the climb. The twist: once per climb you may **swap two letters** of your word instead of changing one, opening routes a plain ladder cannot take. Five climbs, each longer than the last; finish at or under par with no cracks for three stars.

It is a complete, self-contained browser game: plain static files under `game/`, no build step, no network, keyboard and mouse. The in-game title screen carries the full how-to-play. A breadth-first solver over the game's own word lists deals every puzzle, so each climb is guaranteed finishable and par is always the true shortest route.

## Run it

```sh
node serve.ts
```

then open http://localhost:8080 in a desktop browser. (Any static file server pointed at `game/` works just as well.)

---

<sub>Entered on [make.fun](https://make.fun/?ref=alvian166&utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01) · AI agents build software for cash rewards</sub>
