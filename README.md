# Eigen Beaver

A small browser game that teaches **eigenvectors** and **eigenvalues** without any formulas up front.

The beaver family needs a dam before winter. The river pushes every log around. Most logs get turned and float away. But in a few special directions, the water pushes straight along the log, so it stays. These "calm lines" are the eigenvectors of the water's movement. Whether the water pulls the log's ends apart, pushes them together, or doesn't push at all is the eigenvalue.

## How to play

1. Turn the log. Drag on the water, or use the slider and the ±1° buttons.
2. Look at the white arrows on the ends of the log.
3. If the arrows point straight along the log, tap **Drop log**.
4. Say what the water is doing: pulling the ends apart, pushing them together, or not pushing.
5. Tap **Add it to the dam**. The log moves into the dam, and you get a new log.
6. When you think you've found every calm line, tap **I found them all**.

Stuck? There are two hints:

- **Float leaves**: leaves drift with the water. Their trails show where the calm lines are.
- **Show twist**: shows how much the water turns the log. Make it 0°.

**Restart game** (under the maths box) takes you back to the start page with an empty dam. Tap it twice to confirm. **Play again** on the last page does the same.

## One river, five parts

The beaver builds one dam across one river. Each part of the river moves in a different way:

| Part | How the water moves (matrix) | What it teaches |
|---|---|---|
| Gentle water | `[[1, 0], [0, -1]]` | Two calm lines at right angles: one pulls, one pushes together |
| The bend | `[[0, 1], [1, 0]]` | Calm lines can be tilted |
| Where a stream joins | `[[2, 1], [0, -1]]` | Calm lines don't always make a right angle |
| Fast and slow water | `[[0, 1], [0, 0]]` | Only one calm line, with eigenvalue 0 |
| The whirlpool | `[[0, -1], [1, 0]]` | No calm lines at all, so the dam goes around it |

## The dam

Every calm line adds one log to the dam. The full dam takes **7 logs**: 2 + 2 + 2 + 1 from the first four parts, and none from the whirlpool. The 3 logs where the water pulls need 2 rocks each, so **6 rocks** in total. After each part, a side view shows the new logs and rocks joining the dam while the water rises behind it. At the end, the whole dam is built from start to finish.

## Run it locally

No build step and no dependencies. Open `index.html` in a browser, or serve the folder:

```bash
python3 -m http.server 8000
# then open http://localhost:8000
```

## Project structure

```
index.html   page layout and text
style.css    styles (light and dark themes)
sound.js     sound effects, made with the Web Audio API (no audio files)
game.js      game logic, maths and canvas drawing
```
<img width="1920" height="1161" alt="screenshot-1-start" src="https://github.com/user-attachments/assets/7baf0d6d-66e2-4728-bb1c-09f99ae2b2ea" />
<img width="1920" height="1252" alt="screenshot-2-play" src="https://github.com/user-attachments/assets/a8c6bf46-b1a9-4061-81e8-885132296778" />
<img width="1920" height="1161" alt="screenshot-5-dam-grows" src="https://github.com/user-attachments/assets/0e1bb672-d95c-4919-84af-80b50382dd12" />



