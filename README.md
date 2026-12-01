# Concept Vault

Crack the vault, one math concept at a time.

A learning game from **Diamond Hands Development**, playable in any browser on phone, tablet or desktop, and
listed under **Learning** in Diamond Hub.

A math review game. Every concept for your grade sits behind a vault door: 84 concepts from counting to
definite integrals.

- Open a vault to read a **refresher**, a **worked example** and a warm-up question.
- Crack it with five questions. 5/5 earns 3 gems (mastered), 4/5 earns 2, 3/5 earns 1.
- Every answer shows an explanation, so mistakes turn into review.
- The **Mixed Review Vault** asks 10 questions across the whole grade.
- A mastery ring and an "Up next" tag point you to the concepts that need another look.

## Run it

```
python3 -m http.server 8000      # then open http://localhost:8000
```

Any static file server works. Opening `index.html` straight from disk won't work, because browsers block
JavaScript modules on `file://` URLs. There is no build step.

## Deploy on GitHub Pages

Settings → Pages → Deploy from a branch → `main` / root. The `.nojekyll` file is already in place. The game then
lives at `https://diamondhands89.github.io/Math-3/`, which is the address Diamond Hub links to.

## Classroom Credits

Concept Vault is a Diamond Hands learning game for **Math**. Every finished round earns Classroom Credits; the most
a round can earn grows exponentially with the grade the player picks (K–5: 1–10, middle school: 18–54, high school:
94–503). A round under 50% correct earns nothing. A single-concept vault earns half a round of credits; the Mixed Review Vault earns a full round.

- Opened from Diamond Hub, the game knows the student and the hub's address, and tags each round with the student.
- If the game and the hub share a site (both on `diamondhands89.github.io`), the hub reads the rounds directly.
  Otherwise the **Send to Diamond Hub** button on the home screen carries them over in a link.
- Teachers see the credits in Diamond Classroom, under the rules they set for their class (daily or weekly,
  minimum minutes, cap, minimum grade, and only courses aligned with Math).

`js/classroom.js` is shared, unchanged, with Diamond Hub and the other learning games; `js/kit.js` and
`css/kit.css` are shared by the games. Update every copy together.

## Files

```
index.html        screens: vault map, refresher, quiz, result
css/style.css     look
js/main.js        the game
js/mathlib.js     K–12 math topics: lessons, examples and question generators (shared with Digit Dash)
js/classroom.js   Classroom Credits (shared with Diamond Hub)
js/kit.js         shared game helpers: grade picker, sound, confetti, storage
css/kit.css       shared styles for the grade picker and Classroom Credits card
icon.svg          favicon
```
