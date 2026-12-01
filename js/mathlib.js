// Math topics for Kindergarten through Grade 12, each with a short lesson, a worked example and a
// generator that makes endless practice questions. Shared by Digit Dash and Concept Vault.
//
// A generated question: { q: html, a: string, kind: 'num' | 'choice', choices?: html[], explain: html }
//   kind 'num'    → the student types a number; fractions like 3/4 and negatives are fine. Any value
//                   equal to the answer counts (6/8 is accepted for 3/4).
//   kind 'choice' → pick one of `choices`; `a` is the correct entry.

import { randInt, pick, shuffle } from './kit.js';

/* ───────────── helpers ───────────── */

export const gcd = (a, b) => { a = Math.abs(a); b = Math.abs(b); while (b) [a, b] = [b, a % b]; return a || 1; };
export const lcm = (a, b) => Math.abs(a * b) / gcd(a, b);
const nz = (a, b) => { let n; do n = randInt(a, b); while (n === 0); return n; };
const r2 = n => +(+n).toFixed(6);
const neg = n => (n < 0 ? `−${-n}` : `${n}`); // typographic minus for display
const paren = n => (n < 0 ? `(${neg(n)})` : `${n}`);
const commas = n => n.toLocaleString('en-US');

// Simplified fraction as [n, d] with d > 0.
export function simp(n, d) {
  if (d < 0) { n = -n; d = -d; }
  const g = gcd(n, d);
  return [n / g, d / g];
}
// Plain-text answer: "3/4", "-2", "5"
export const fracText = (n, d) => { const [a, b] = simp(n, d); return b === 1 ? `${a}` : `${a}/${b}`; };
// Stacked fraction for display.
export const fr = (n, d) => `<span class="fr"><span>${neg(n)}</span><span>${d}</span></span>`;
export const frS = (n, d) => { const [a, b] = simp(n, d); return b === 1 ? neg(a) : fr(a, b); };
const sup = (b, e) => `${b}<sup>${e}</sup>`;
const sq = '²';
const term = (c, v, first = false) => {
  if (c === 0) return '';
  const sign = c < 0 ? (first ? '−' : ' − ') : first ? '' : ' + ';
  const abs = Math.abs(c);
  return `${sign}${abs === 1 && v ? '' : abs}${v}`;
};
const poly = (...terms) => terms.map(([c, v], i) => term(c, v, i === 0 || terms.slice(0, i).every(([x]) => x === 0))).join('') || '0';

// Turn typed input into a number. Accepts "−3", "-3", "2.5", "3/4", "-3/4", "1 1/2".
export function parseNum(s) {
  const t = String(s).trim().replace(/[−–]/g, '-').replace(/,/g, '').replace(/\s+/g, ' ');
  let m = t.match(/^(-?)(\d+) (\d+)\/(\d+)$/);
  if (m) { const v = +m[2] + +m[3] / +m[4]; return m[1] ? -v : v; }
  m = t.match(/^(-?\d*\.?\d+)\/(-?\d*\.?\d+)$/);
  if (m) return +m[2] === 0 ? NaN : +m[1] / +m[2];
  return /^-?(\d+\.?\d*|\.\d+)$/.test(t) ? +t : NaN;
}
export const sameNum = (input, answer) => {
  const a = parseNum(input), b = parseNum(answer);
  return Number.isFinite(a) && Number.isFinite(b) && Math.abs(a - b) < 1e-6;
};

// Multiple choice: the answer plus up to three distinct wrong options.
function mc(q, a, wrongs, explain) {
  const seen = new Set([a]);
  const opts = [];
  for (const w of wrongs) {
    const s = String(w);
    if (!seen.has(s)) { seen.add(s); opts.push(s); }
    if (opts.length === 3) break;
  }
  return { q, a: String(a), kind: 'choice', choices: shuffle([String(a), ...opts]), explain };
}
const num = (q, a, explain) => ({ q, a: String(a), kind: 'num', explain });

/* ───────────── topics ───────────── */

export const TOPICS = [];
const T = (grade, id, title, { quick = true, summary, example, gen }) => TOPICS.push({ grade, id, title, quick, summary, example, gen });

const EMOJI = ['🍎', '⭐', '🐟', '🌼', '🚗', '🍪', '🎈', '🐞'];

/* ── Kindergarten ── */

T(0, 'k-count', 'Counting to 10', {
  summary: 'Point to each object once and say the next number. The last number you say tells how many there are.',
  example: '🍎🍎🍎🍎 → 1, 2, 3, 4. There are <b>4</b> apples.',
  gen() {
    const n = randInt(1, 10), e = pick(EMOJI);
    return num(`How many?<div class="objs">${e.repeat(n)}</div>`, n, `Count each one: 1 to ${n}. There are <b>${n}</b>.`);
  },
});
T(0, 'k-add', 'Adding within 10', {
  summary: 'Adding puts two groups together. Start at the bigger number and count on.',
  example: '3 + 2: start at 3, count on 2 more → 4, 5. So 3 + 2 = <b>5</b>.',
  gen() {
    const s = randInt(2, 10), a = randInt(1, s - 1), b = s - a;
    return num(`${a} + ${b} = ?`, s, `Start at ${Math.max(a, b)} and count on ${Math.min(a, b)}: <b>${s}</b>.`);
  },
});
T(0, 'k-sub', 'Taking away within 10', {
  summary: 'Subtracting takes some away. Start with the whole group and count back.',
  example: '7 − 3: start at 7, count back 3 → 6, 5, 4. So 7 − 3 = <b>4</b>.',
  gen() {
    const a = randInt(2, 10), b = randInt(1, a - 1);
    return num(`${a} − ${b} = ?`, a - b, `Start at ${a} and count back ${b}: <b>${a - b}</b>.`);
  },
});
T(0, 'k-compare', 'Bigger or smaller', {
  summary: 'A number is greater when it comes later when you count. 8 comes after 5, so 8 is greater.',
  example: 'Which is greater, 6 or 9? Counting goes 6, 7, 8, 9, so <b>9</b> is greater.',
  gen() {
    const a = randInt(0, 20); let b; do b = randInt(0, 20); while (b === a);
    const more = Math.random() < 0.6;
    const ans = more ? Math.max(a, b) : Math.min(a, b);
    return mc(`Which number is <b>${more ? 'greater' : 'less'}</b>?`, ans, [a, b].filter(x => x !== ans),
      `${Math.min(a, b)} comes before ${Math.max(a, b)} when you count, so <b>${ans}</b> is ${more ? 'greater' : 'less'}.`);
  },
});
T(0, 'k-next', 'What comes next', {
  summary: 'Counting up adds 1 each time. The number after 12 is 13; the number before 12 is 11.',
  example: 'What comes right after 15? Count: 15, <b>16</b>.',
  gen() {
    const after = Math.random() < 0.65, n = randInt(after ? 0 : 1, 19);
    return num(`What number comes right <b>${after ? 'after' : 'before'}</b> ${n}?`, after ? n + 1 : n - 1,
      `${after ? `${n}, <b>${n + 1}</b>` : `<b>${n - 1}</b>, ${n}`}.`);
  },
});

/* ── Grade 1 ── */

T(1, 'g1-add20', 'Adding within 20', {
  summary: 'Make a ten to add quickly: 8 + 5 → 8 + 2 makes 10, then 3 more is 13.',
  example: '9 + 6 = 9 + 1 + 5 = 10 + 5 = <b>15</b>.',
  gen() {
    const a = randInt(3, 9), b = randInt(11 - a, 9);
    return num(`${a} + ${b} = ?`, a + b, `${a} + ${10 - a} = 10, then ${b - (10 - a)} more is <b>${a + b}</b>.`);
  },
});
T(1, 'g1-sub20', 'Subtracting within 20', {
  summary: 'Think addition: for 14 − 6, ask "6 plus what makes 14?" The answer is 8.',
  example: '13 − 5: 5 + 8 = 13, so 13 − 5 = <b>8</b>.',
  gen() {
    const b = randInt(2, 9), c = randInt(2, 9), a = b + c;
    return num(`${a} − ${b} = ?`, c, `${b} + ${c} = ${a}, so ${a} − ${b} = <b>${c}</b>.`);
  },
});
T(1, 'g1-missing', 'Missing numbers', {
  summary: 'In 7 + ? = 12, find what you add to 7 to reach 12. Count up or subtract: 12 − 7 = 5.',
  example: '6 + ? = 11 → 11 − 6 = <b>5</b>.',
  gen() {
    const a = randInt(2, 12), c = randInt(a + 1, 20);
    return num(`${a} + ? = ${c}`, c - a, `${c} − ${a} = <b>${c - a}</b>.`);
  },
});
T(1, 'g1-place', 'Tens and ones', {
  summary: 'A two-digit number is made of tens and ones. 4 tens and 7 ones is 40 + 7 = 47.',
  example: '6 tens and 2 ones = 60 + 2 = <b>62</b>.',
  gen() {
    const t = randInt(1, 9), o = randInt(0, 9);
    return num(`${t} tens and ${o} ones = ?`, t * 10 + o, `${t * 10} + ${o} = <b>${t * 10 + o}</b>.`);
  },
});
T(1, 'g1-tenmore', '10 more, 10 less', {
  summary: 'Adding or taking away 10 changes only the tens digit: 34 + 10 = 44, 34 − 10 = 24.',
  example: '10 more than 57 is <b>67</b>.',
  gen() {
    const more = Math.random() < 0.5, n = randInt(more ? 10 : 20, 89);
    return num(`What is 10 <b>${more ? 'more' : 'less'}</b> than ${n}?`, more ? n + 10 : n - 10,
      `Only the tens digit changes: <b>${more ? n + 10 : n - 10}</b>.`);
  },
});

/* ── Grade 2 ── */

T(2, 'g2-add', 'Adding two-digit numbers', {
  summary: 'Add the tens, then add the ones, then put them together. Regroup 10 ones as a ten.',
  example: '38 + 45: 30 + 40 = 70, 8 + 5 = 13, 70 + 13 = <b>83</b>.',
  gen() {
    const a = randInt(12, 68), b = randInt(11, 99 - a);
    return num(`${a} + ${b} = ?`, a + b, `Tens: ${a - (a % 10)} + ${b - (b % 10)} = ${a - (a % 10) + b - (b % 10)}. Ones: ${a % 10} + ${b % 10} = ${(a % 10) + (b % 10)}. Total <b>${a + b}</b>.`);
  },
});
T(2, 'g2-sub', 'Subtracting two-digit numbers', {
  summary: 'Subtract tens and ones. If there aren\'t enough ones, trade a ten for 10 ones first.',
  example: '72 − 38: trade a ten → 60 + 12. 12 − 8 = 4, 60 − 30 = 30, so <b>34</b>.',
  gen() {
    const a = randInt(30, 99), b = randInt(11, a - 5);
    return num(`${a} − ${b} = ?`, a - b, `${a} − ${b} = <b>${a - b}</b> (check: ${a - b} + ${b} = ${a}).`);
  },
});
T(2, 'g2-skip', 'Skip counting', {
  summary: 'Skip counting adds the same amount each time: by 5s (5, 10, 15), 10s (10, 20, 30) or 100s.',
  example: '35, 40, 45, ? → counting by 5s, the next is <b>50</b>.',
  gen() {
    const step = pick([2, 5, 10, 100]), start = step * randInt(1, step === 100 ? 6 : 12);
    const seq = [0, 1, 2].map(i => start + i * step);
    return num(`${seq.map(commas).join(', ')}, ?`, start + 3 * step, `Counting by ${step}s: ${commas(seq[2])} + ${step} = <b>${commas(start + 3 * step)}</b>.`);
  },
});
T(2, 'g2-evenodd', 'Even and odd', {
  summary: 'Even numbers split into two equal groups and end in 0, 2, 4, 6 or 8. Odd numbers end in 1, 3, 5, 7 or 9.',
  example: '34 ends in 4, so it is <b>even</b>.',
  gen() {
    const n = randInt(3, 99), even = n % 2 === 0;
    return mc(`Is ${n} even or odd?`, even ? 'Even' : 'Odd', [even ? 'Odd' : 'Even'], `${n} ends in ${n % 10}, so it is <b>${even ? 'even' : 'odd'}</b>.`);
  },
});
T(2, 'g2-money', 'Counting coins', {
  quick: false,
  summary: 'Quarter = 25¢, dime = 10¢, nickel = 5¢, penny = 1¢. Start with the biggest coins and count on.',
  example: '2 quarters, 1 dime, 3 pennies: 25, 50, 60, 61, 62, 63 → <b>63¢</b>.',
  gen() {
    const q = randInt(0, 3), d = randInt(0, 4), n = randInt(0, 3), p = randInt(1, 4);
    const parts = [[q, 'quarter', 25], [d, 'dime', 10], [n, 'nickel', 5], [p, 'penny', 1]].filter(x => x[0]);
    const total = q * 25 + d * 10 + n * 5 + p;
    const say = parts.map(([c, w]) => `${c} ${c === 1 ? w : w === 'penny' ? 'pennies' : `${w}s`}`).join(', ');
    return num(`How many cents? ${say}.`, total, `${parts.map(([c, , v]) => `${c} × ${v}¢`).join(' + ')} = <b>${total}¢</b>.`);
  },
});
T(2, 'g2-placevalue', 'Hundreds, tens and ones', {
  summary: 'In a three-digit number, the digits stand for hundreds, tens and ones. In 472: 4 hundreds, 7 tens, 2 ones.',
  example: 'In 583, the tens digit is <b>8</b> (it means 80).',
  gen() {
    const n = randInt(101, 999), place = pick(['hundreds', 'tens', 'ones']);
    const d = place === 'hundreds' ? Math.floor(n / 100) : place === 'tens' ? Math.floor(n / 10) % 10 : n % 10;
    return num(`In ${n}, what digit is in the <b>${place}</b> place?`, d, `${n} = ${Math.floor(n / 100)} hundreds, ${Math.floor(n / 10) % 10} tens, ${n % 10} ones. The ${place} digit is <b>${d}</b>.`);
  },
});

/* ── Grade 3 ── */

T(3, 'g3-mult', 'Multiplication facts', {
  summary: 'Multiplication is repeated addition: 4 × 6 means 4 groups of 6, which is 24.',
  example: '7 × 8 = <b>56</b> (seven groups of eight).',
  gen() {
    const a = randInt(2, 10), b = randInt(2, 10);
    return num(`${a} × ${b} = ?`, a * b, `${a} groups of ${b} = <b>${a * b}</b>.`);
  },
});
T(3, 'g3-div', 'Division facts', {
  summary: 'Division splits into equal groups. Use the matching multiplication fact: 42 ÷ 6 = 7 because 6 × 7 = 42.',
  example: '56 ÷ 8 = <b>7</b>, because 8 × 7 = 56.',
  gen() {
    const a = randInt(2, 10), b = randInt(2, 10);
    return num(`${a * b} ÷ ${a} = ?`, b, `${a} × ${b} = ${a * b}, so ${a * b} ÷ ${a} = <b>${b}</b>.`);
  },
});
T(3, 'g3-round', 'Rounding to 10 and 100', {
  summary: 'Look at the digit to the right of the place you round to. 5 or more rounds up; 4 or less rounds down.',
  example: '347 to the nearest ten: the ones digit is 7, so round up to <b>350</b>.',
  gen() {
    const n = randInt(101, 989), to = pick([10, 100]);
    const r = Math.round(n / to) * to;
    return num(`Round ${n} to the nearest ${to}.`, r, `Look at the ${to === 10 ? 'ones' : 'tens'} digit (${to === 10 ? n % 10 : Math.floor(n / 10) % 10}): ${(to === 10 ? n % 10 : Math.floor(n / 10) % 10) >= 5 ? 'round up' : 'round down'} to <b>${r}</b>.`);
  },
});
T(3, 'g3-area', 'Area of rectangles', {
  summary: 'Area is how many unit squares cover a shape. For a rectangle, area = length × width.',
  example: 'A 6 by 4 rectangle covers 6 × 4 = <b>24</b> square units.',
  gen() {
    const l = randInt(2, 12), w = randInt(2, 10);
    return num(`A rectangle is ${l} units long and ${w} units wide. What is its area in square units?`, l * w, `${l} × ${w} = <b>${l * w}</b> square units.`);
  },
});
T(3, 'g3-perimeter', 'Perimeter', {
  summary: 'Perimeter is the distance around a shape. Add every side. For a rectangle: 2 × length + 2 × width.',
  example: 'A 7 by 3 rectangle: 7 + 3 + 7 + 3 = <b>20</b> units.',
  gen() {
    const l = randInt(3, 15), w = randInt(2, 10);
    return num(`What is the perimeter of a rectangle ${l} units long and ${w} units wide?`, 2 * (l + w), `${l} + ${w} + ${l} + ${w} = <b>${2 * (l + w)}</b> units.`);
  },
});
T(3, 'g3-fraccompare', 'Comparing fractions', {
  summary: 'Same bottom number (denominator)? The bigger top wins. Same top number? The smaller bottom wins, because the pieces are bigger.',
  example: fr(1, 3) + ' vs ' + fr(1, 6) + ': thirds are bigger pieces than sixths, so <b>' + fr(1, 3) + '</b> is greater.',
  gen() {
    if (Math.random() < 0.5) {
      const d = randInt(3, 10), a = randInt(1, d - 1); let b; do b = randInt(1, d - 1); while (b === a);
      const big = Math.max(a, b);
      return mc('Which fraction is greater?', fr(big, d), [fr(Math.min(a, b), d)], `Same size pieces (${d}ths), so more pieces is greater: <b>${fr(big, d)}</b>.`);
    }
    const n = randInt(1, 3), a = randInt(n + 1, 8); let b; do b = randInt(n + 1, 10); while (b === a);
    const big = Math.min(a, b);
    return mc('Which fraction is greater?', fr(n, big), [fr(n, Math.max(a, b))], `Same number of pieces, but ${big}ths are bigger pieces: <b>${fr(n, big)}</b>.`);
  },
});

/* ── Grade 4 ── */

T(4, 'g4-mult', 'Multi-digit multiplication', {
  summary: 'Break the bigger number into place values, multiply each part, then add. 34 × 6 = 30 × 6 + 4 × 6.',
  example: '47 × 6 = 240 + 42 = <b>282</b>.',
  gen() {
    const a = randInt(12, 99), b = randInt(3, 9);
    const t = a - (a % 10);
    return num(`${a} × ${b} = ?`, a * b, `${t} × ${b} = ${t * b}, ${a % 10} × ${b} = ${(a % 10) * b}, total <b>${a * b}</b>.`);
  },
});
T(4, 'g4-div', 'Division with remainders', {
  summary: 'Find how many whole groups fit, then what is left over. 47 ÷ 5: 5 × 9 = 45, with 2 left, so 9 R2.',
  example: '38 ÷ 7 = <b>5 R3</b>, because 7 × 5 = 35 and 38 − 35 = 3.',
  gen() {
    const d = randInt(3, 9), q = randInt(4, 15), r = randInt(1, d - 1), n = d * q + r;
    return mc(`${n} ÷ ${d} = ?`, `${q} R${r}`, [`${q} R${r + 1 < d ? r + 1 : r - 1}`, `${q + 1} R${r}`, `${q - 1} R${r}`, `${q} R${d - r}`],
      `${d} × ${q} = ${d * q}, and ${n} − ${d * q} = ${r}. So <b>${q} R${r}</b>.`);
  },
});
T(4, 'g4-equivfrac', 'Equivalent fractions', {
  summary: 'Multiply the top and bottom by the same number and the fraction keeps its value: ' + fr(2, 3) + ' = ' + fr(8, 12) + '.',
  example: fr(3, 4) + ' = ?/20 → 4 × 5 = 20, so 3 × 5 = <b>15</b>.',
  gen() {
    const d = randInt(2, 9), n = randInt(1, d - 1), k = randInt(2, 6);
    return num(`${fr(n, d)} = <span class="fr"><span>?</span><span>${d * k}</span></span>`, n * k, `${d} × ${k} = ${d * k}, so multiply the top by ${k} too: <b>${n * k}</b>.`);
  },
});
T(4, 'g4-addfrac', 'Adding fractions (same denominator)', {
  summary: 'When the bottoms match, add the tops and keep the bottom: ' + fr(2, 7) + ' + ' + fr(3, 7) + ' = ' + fr(5, 7) + '.',
  example: fr(3, 8) + ' + ' + fr(4, 8) + ' = <b>' + fr(7, 8) + '</b>.',
  gen() {
    const d = randInt(3, 12), a = randInt(1, d - 2), b = randInt(1, d - a - 1);
    const sub = Math.random() < 0.35 && a > b;
    return num(`${fr(a, d)} ${sub ? '−' : '+'} ${fr(b, d)} = ?`, `${sub ? a - b : a + b}/${d}`,
      `${sub ? 'Subtract' : 'Add'} the tops: ${a} ${sub ? '−' : '+'} ${b} = ${sub ? a - b : a + b}. Keep ${d}: <b>${fr(sub ? a - b : a + b, d)}</b>.`);
  },
});
T(4, 'g4-prime', 'Prime and composite', {
  summary: 'A prime number has exactly two factors: 1 and itself (2, 3, 5, 7, 11…). A composite number has more.',
  example: '21 = 3 × 7, so 21 is <b>composite</b>. 23 has no factors but 1 and 23, so it is prime.',
  gen() {
    const primes = [2, 3, 5, 7, 11, 13, 17, 19, 23, 29, 31, 37, 41, 43, 47, 53, 59, 61, 67, 71, 73, 79, 83, 89, 97];
    const isP = Math.random() < 0.5;
    let n;
    if (isP) n = pick(primes);
    else do n = randInt(4, 99); while (primes.includes(n));
    let f = 2; while (!isP && n % f) f++;
    return mc(`Is ${n} prime or composite?`, isP ? 'Prime' : 'Composite', [isP ? 'Composite' : 'Prime'],
      isP ? `${n}'s only factors are 1 and ${n}: <b>prime</b>.` : `${n} = ${f} × ${n / f}: <b>composite</b>.`);
  },
});
T(4, 'g4-round', 'Rounding large numbers', {
  summary: 'To round to a place, look one digit to the right. 5 or more rounds up.',
  example: '46,712 to the nearest thousand: the hundreds digit is 7, so <b>47,000</b>.',
  gen() {
    const n = randInt(1001, 99999), to = pick([100, 1000]);
    const r = Math.round(n / to) * to;
    return num(`Round ${commas(n)} to the nearest ${commas(to)}.`, r, `Look at the ${to === 100 ? 'tens' : 'hundreds'} digit: round to <b>${commas(r)}</b>.`);
  },
});

/* ── Grade 5 ── */

T(5, 'g5-decimals', 'Adding and subtracting decimals', {
  summary: 'Line up the decimal points, fill empty places with zeros, then add or subtract like whole numbers.',
  example: '4.7 + 2.35 = 4.70 + 2.35 = <b>7.05</b>.',
  gen() {
    const a = randInt(110, 999) / 100, b = randInt(11, 499) / 100;
    const sub = Math.random() < 0.5 && a > b;
    const ans = r2(sub ? a - b : a + b);
    return num(`${a} ${sub ? '−' : '+'} ${b} = ?`, ans, `Line up the points: ${a.toFixed(2)} ${sub ? '−' : '+'} ${b.toFixed(2)} = <b>${ans}</b>.`);
  },
});
T(5, 'g5-pow10', 'Multiplying by 10, 100, 1000', {
  summary: 'Multiplying by 10 moves every digit one place left; dividing by 10 moves them one place right.',
  example: '3.47 × 100 = <b>347</b>. 52.6 ÷ 10 = <b>5.26</b>.',
  gen() {
    const p = pick([10, 100, 1000]), x = randInt(11, 9999) / pick([10, 100]);
    const div = Math.random() < 0.4;
    const ans = r2(div ? x / p : x * p);
    return num(`${x} ${div ? '÷' : '×'} ${commas(p)} = ?`, ans, `Move the digits ${String(p).length - 1} place${p > 10 ? 's' : ''} ${div ? 'right' : 'left'}: <b>${ans}</b>.`);
  },
});
T(5, 'g5-addfrac', 'Adding fractions (unlike denominators)', {
  quick: false,
  summary: 'Rewrite both fractions with a common denominator, then add the tops. ' + fr(1, 2) + ' + ' + fr(1, 3) + ' = ' + fr(3, 6) + ' + ' + fr(2, 6) + ' = ' + fr(5, 6) + '.',
  example: fr(2, 3) + ' + ' + fr(1, 4) + ' = ' + fr(8, 12) + ' + ' + fr(3, 12) + ' = <b>' + fr(11, 12) + '</b>.',
  gen() {
    let b, d; do { b = randInt(2, 6); d = randInt(2, 8); } while (b === d);
    const a = randInt(1, b - 1), c = randInt(1, d - 1), L = lcm(b, d);
    const n = a * (L / b) + c * (L / d);
    return num(`${fr(a, b)} + ${fr(c, d)} = ?`, fracText(n, L), `Common denominator ${L}: ${fr(a * (L / b), L)} + ${fr(c * (L / d), L)} = <b>${frS(n, L)}</b>.`);
  },
});
T(5, 'g5-ooo', 'Order of operations', {
  summary: 'Parentheses first, then multiplication and division (left to right), then addition and subtraction (left to right).',
  example: '4 + 3 × 5 = 4 + 15 = <b>19</b>. (4 + 3) × 5 = 7 × 5 = <b>35</b>.',
  gen() {
    const a = randInt(2, 12), b = randInt(2, 9), c = randInt(2, 9);
    const forms = [
      [`${a} + ${b} × ${c}`, a + b * c, `${b} × ${c} = ${b * c} first, then ${a} + ${b * c}`],
      [`(${a} + ${b}) × ${c}`, (a + b) * c, `${a} + ${b} = ${a + b} first, then × ${c}`],
      [`${a * c} ÷ ${c} + ${b}`, a + b, `${a * c} ÷ ${c} = ${a} first, then + ${b}`],
      [`${b} × ${c} − ${a}`, b * c - a, `${b} × ${c} = ${b * c} first, then − ${a}`],
    ];
    const [q, ans, why] = pick(forms);
    return num(`${q} = ?`, ans, `${why} = <b>${neg(ans)}</b>.`);
  },
});
T(5, 'g5-volume', 'Volume of boxes', {
  summary: 'Volume is how many unit cubes fill a solid. For a rectangular box: length × width × height.',
  example: 'A 4 × 3 × 5 box holds 4 × 3 × 5 = <b>60</b> cubic units.',
  gen() {
    const l = randInt(2, 10), w = randInt(2, 8), h = randInt(2, 9);
    return num(`What is the volume of a box ${l} by ${w} by ${h} units, in cubic units?`, l * w * h, `${l} × ${w} × ${h} = <b>${l * w * h}</b> cubic units.`);
  },
});
T(5, 'g5-fracwhole', 'Fraction of a whole number', {
  summary: 'To find ' + fr(3, 4) + ' of 20, divide by the bottom (20 ÷ 4 = 5) and multiply by the top (5 × 3 = 15).',
  example: fr(2, 5) + ' of 35 = 35 ÷ 5 × 2 = <b>14</b>.',
  gen() {
    const d = randInt(2, 10), n = randInt(1, d - 1), k = randInt(2, 12);
    return num(`What is ${fr(n, d)} of ${d * k}?`, n * k, `${d * k} ÷ ${d} = ${k}, × ${n} = <b>${n * k}</b>.`);
  },
});

/* ── Grade 6 ── */

T(6, 'g6-unitrate', 'Unit rates', {
  summary: 'A unit rate is the amount for one: divide the total by how many. $12 for 4 → $3 each.',
  example: '150 miles in 3 hours = 150 ÷ 3 = <b>50</b> miles per hour.',
  gen() {
    const k = randInt(2, 9), u = randInt(2, 25);
    const [thing, unit] = pick([['notebooks', 'dollars per notebook'], ['hours', 'miles per hour'], ['pounds', 'dollars per pound'], ['minutes', 'pages per minute']]);
    const total = k * u;
    const q = thing === 'hours' ? `A car goes ${total} miles in ${k} hours. How many miles per hour?`
      : thing === 'minutes' ? `A printer prints ${total} pages in ${k} minutes. How many pages per minute?`
        : `${k} ${thing} cost $${total}. How many ${unit}?`;
    return num(q, u, `${total} ÷ ${k} = <b>${u}</b>.`);
  },
});
T(6, 'g6-percent', 'Percent of a number', {
  summary: 'Percent means "out of 100". 30% of 80 = 0.30 × 80 = 24. Tip: 10% is the number ÷ 10.',
  example: '25% of 60 = 60 ÷ 4 = <b>15</b>.',
  gen() {
    const p = pick([10, 20, 25, 30, 40, 50, 60, 75, 5, 15]), n = pick([20, 40, 60, 80, 100, 120, 200, 240, 300, 400]);
    const ans = r2((p * n) / 100);
    return num(`What is ${p}% of ${n}?`, ans, `${p}% = ${p / 100}, and ${p / 100} × ${n} = <b>${ans}</b>.`);
  },
});
T(6, 'g6-exponents', 'Exponents', {
  summary: 'An exponent says how many times to multiply the base by itself: 2<sup>5</sup> = 2 × 2 × 2 × 2 × 2 = 32.',
  example: '3<sup>4</sup> = 3 × 3 × 3 × 3 = <b>81</b>.',
  gen() {
    const b = randInt(2, 10), e = b <= 3 ? randInt(2, 5) : b <= 5 ? randInt(2, 4) : randInt(2, 3);
    return num(`${sup(b, e)} = ?`, b ** e, `${Array(e).fill(b).join(' × ')} = <b>${commas(b ** e)}</b>.`);
  },
});
T(6, 'g6-evaluate', 'Evaluating expressions', {
  summary: 'Replace the variable with its value, then follow the order of operations.',
  example: '4x + 7 when x = 3: 4 × 3 + 7 = 12 + 7 = <b>19</b>.',
  gen() {
    const a = randInt(2, 9), b = randInt(1, 20), x = randInt(1, 10);
    const minus = Math.random() < 0.3 && a * x > b;
    const ans = minus ? a * x - b : a * x + b;
    return num(`Evaluate ${a}x ${minus ? '−' : '+'} ${b} when x = ${x}.`, ans, `${a} × ${x} ${minus ? '−' : '+'} ${b} = ${a * x} ${minus ? '−' : '+'} ${b} = <b>${ans}</b>.`);
  },
});
T(6, 'g6-gcf', 'GCF and LCM', {
  summary: 'The greatest common factor (GCF) is the biggest number that divides both. The least common multiple (LCM) is the smallest number both divide into.',
  example: 'GCF of 12 and 18 = <b>6</b>. LCM of 4 and 6 = <b>12</b>.',
  gen() {
    if (Math.random() < 0.5) {
      const g = randInt(2, 12), a = g * randInt(1, 6); let b; do b = g * randInt(1, 6); while (b === a);
      const G = gcd(a, b);
      return num(`What is the GCF of ${a} and ${b}?`, G, `${a} = ${G} × ${a / G} and ${b} = ${G} × ${b / G}; the greatest common factor is <b>${G}</b>.`);
    }
    const a = randInt(2, 12); let b; do b = randInt(2, 15); while (b === a);
    return num(`What is the LCM of ${a} and ${b}?`, lcm(a, b), `Multiples of ${Math.max(a, b)}: the first one ${Math.min(a, b)} divides is <b>${lcm(a, b)}</b>.`);
  },
});
T(6, 'g6-fracdiv', 'Dividing fractions', {
  quick: false,
  summary: 'To divide by a fraction, multiply by its reciprocal (flip it): ' + fr(2, 3) + ' ÷ ' + fr(1, 4) + ' = ' + fr(2, 3) + ' × ' + fr(4, 1) + ' = ' + fr(8, 3) + '.',
  example: fr(3, 4) + ' ÷ ' + fr(1, 2) + ' = ' + fr(3, 4) + ' × ' + fr(2, 1) + ' = ' + fr(6, 4) + ' = <b>' + fr(3, 2) + '</b>.',
  gen() {
    const b = randInt(2, 9), a = randInt(1, b - 1), d = randInt(2, 9), c = randInt(1, d - 1);
    return num(`${fr(a, b)} ÷ ${fr(c, d)} = ?`, fracText(a * d, b * c), `Flip and multiply: ${fr(a, b)} × ${fr(d, c)} = ${fr(a * d, b * c)} = <b>${frS(a * d, b * c)}</b>.`);
  },
});
T(6, 'g6-abs', 'Absolute value', {
  summary: 'Absolute value is distance from zero, so it is never negative: |−9| = 9 and |9| = 9.',
  example: '|−14| = <b>14</b>.',
  gen() {
    const n = nz(-50, 50);
    return num(`|${neg(n)}| = ?`, Math.abs(n), `${neg(n)} is ${Math.abs(n)} away from zero: <b>${Math.abs(n)}</b>.`);
  },
});

/* ── Grade 7 ── */

T(7, 'g7-integers', 'Integer operations', {
  summary: 'Subtracting a negative is adding. Multiplying or dividing: same signs → positive, different signs → negative.',
  example: '−6 − (−4) = −6 + 4 = <b>−2</b>. (−3) × 5 = <b>−15</b>.',
  gen() {
    const a = nz(-15, 15), b = nz(-12, 12), op = pick(['+', '−', '×', '÷']);
    if (op === '÷') { const p = a * b; return num(`${neg(p)} ÷ ${paren(b)} = ?`, a, `${p < 0 !== b < 0 ? 'Different' : 'Same'} signs → ${a < 0 ? 'negative' : 'positive'}: <b>${neg(a)}</b>.`); }
    const ans = op === '+' ? a + b : op === '−' ? a - b : a * b;
    const why = op === '−' ? `${neg(a)} − ${paren(b)} = ${neg(a)} + ${paren(-b)}` : op === '×' ? `${(a < 0) === (b < 0) ? 'Same' : 'Different'} signs → ${ans < 0 ? 'negative' : 'positive'}` : `${neg(a)} + ${paren(b)}`;
    return num(`${neg(a)} ${op} ${paren(b)} = ?`, ans, `${why} = <b>${neg(ans)}</b>.`);
  },
});
T(7, 'g7-proportion', 'Solving proportions', {
  summary: 'In a proportion a/b = c/d, cross-multiply: a × d = b × c, then divide to find the missing value.',
  example: fr(3, 4) + ' = ' + fr('x', 20) + ' → 4x = 60 → x = <b>15</b>.',
  gen() {
    const b = randInt(2, 9), a = randInt(1, 12), k = randInt(2, 8);
    return num(`Solve: ${fr(a, b)} = <span class="fr"><span>x</span><span>${b * k}</span></span>`, a * k, `${b} × x = ${a} × ${b * k} → x = ${a * b * k} ÷ ${b} = <b>${a * k}</b>.`);
  },
});
T(7, 'g7-discount', 'Discounts and tax', {
  quick: false,
  summary: 'A discount takes a percent off: price × (1 − rate). Tax adds a percent: price × (1 + rate).',
  example: '$80 at 25% off: 80 × 0.75 = <b>$60</b>.',
  gen() {
    const p = pick([20, 40, 50, 60, 80, 120, 150, 200]), r = pick([10, 20, 25, 30, 40, 50]);
    const tax = Math.random() < 0.3;
    const rate = tax ? pick([5, 8, 10]) : r;
    const ans = r2(tax ? p * (1 + rate / 100) : p * (1 - rate / 100));
    return num(tax ? `A $${p} item has ${rate}% sales tax. What is the total, in dollars?` : `A $${p} jacket is ${rate}% off. What is the sale price, in dollars?`, ans,
      `${p} × ${tax ? 1 + rate / 100 : 1 - rate / 100} = <b>$${ans}</b>.`);
  },
});
T(7, 'g7-twostep', 'Two-step equations', {
  summary: 'Undo operations in reverse order: first undo + or −, then undo × or ÷.',
  example: '3x + 5 = 20 → 3x = 15 → x = <b>5</b>.',
  gen() {
    const a = nz(-9, 9), x = randInt(-10, 12), b = randInt(-20, 20), c = a * x + b;
    return num(`Solve for x: ${poly([a, 'x'], [b, ''])} = ${neg(c)}`, x, `${poly([a, 'x'])} = ${neg(c)} ${b < 0 ? '+' : '−'} ${Math.abs(b)} = ${neg(c - b)}, so x = ${neg(c - b)} ÷ ${paren(a)} = <b>${neg(x)}</b>.`);
  },
});
T(7, 'g7-circle', 'Circles', {
  summary: 'Circumference C = 2πr (or πd). Area A = πr². Answers are often left "in terms of π".',
  example: 'Radius 5: C = <b>10π</b>, A = <b>25π</b>.',
  gen() {
    const r = randInt(2, 12), area = Math.random() < 0.5;
    const ans = area ? `${r * r}π` : `${2 * r}π`;
    return mc(`A circle has radius ${r}. What is its ${area ? 'area' : 'circumference'}?`, ans,
      area ? [`${2 * r}π`, `${r}π`, `${r * r * 2}π`] : [`${r * r}π`, `${r}π`, `${4 * r}π`],
      area ? `A = πr² = π × ${r}² = <b>${r * r}π</b>.` : `C = 2πr = 2 × π × ${r} = <b>${2 * r}π</b>.`);
  },
});
T(7, 'g7-probability', 'Simple probability', {
  summary: 'Probability = favorable outcomes ÷ total outcomes. It is always between 0 and 1.',
  example: 'A bag has 3 red and 5 blue marbles. P(red) = <b>' + fr(3, 8) + '</b>.',
  gen() {
    const r = randInt(1, 9), b = randInt(1, 9), g = randInt(0, 6);
    const tot = r + b + g;
    return num(`A bag has ${r} red, ${b} blue${g ? ` and ${g} green` : ''} marbles. What is the probability of picking red? (Write a fraction.)`, fracText(r, tot),
      `${r} red out of ${tot} total = <b>${frS(r, tot)}</b>.`);
  },
});

/* ── Grade 8 ── */

T(8, 'g8-exprules', 'Exponent rules', {
  summary: 'Multiply same bases → add exponents. Divide → subtract. Power of a power → multiply.',
  example: 'x<sup>3</sup> · x<sup>4</sup> = x<sup>7</sup>. (x<sup>2</sup>)<sup>5</sup> = x<sup>10</sup>. x<sup>9</sup> ÷ x<sup>4</sup> = x<sup>5</sup>.',
  gen() {
    const a = randInt(2, 9), b = randInt(2, 8), kind = randInt(0, 2);
    if (kind === 0) return num(`x<sup>${a}</sup> · x<sup>${b}</sup> = x<sup>?</sup>`, a + b, `Same base, multiply → add exponents: ${a} + ${b} = <b>${a + b}</b>.`);
    if (kind === 1) return num(`(x<sup>${a}</sup>)<sup>${b}</sup> = x<sup>?</sup>`, a * b, `Power of a power → multiply: ${a} × ${b} = <b>${a * b}</b>.`);
    const big = a + b;
    return num(`x<sup>${big}</sup> ÷ x<sup>${b}</sup> = x<sup>?</sup>`, a, `Same base, divide → subtract exponents: ${big} − ${b} = <b>${a}</b>.`);
  },
});
T(8, 'g8-roots', 'Square and cube roots', {
  summary: '√n asks "what number times itself is n?" ∛n asks "what number used three times is n?"',
  example: '√144 = <b>12</b> (12 × 12 = 144). ∛64 = <b>4</b> (4 × 4 × 4 = 64).',
  gen() {
    if (Math.random() < 0.65) { const n = randInt(2, 20); return num(`√${n * n} = ?`, n, `${n} × ${n} = ${n * n}, so √${n * n} = <b>${n}</b>.`); }
    const n = randInt(2, 10);
    return num(`∛${n ** 3} = ?`, n, `${n} × ${n} × ${n} = ${n ** 3}, so ∛${n ** 3} = <b>${n}</b>.`);
  },
});
T(8, 'g8-sci', 'Scientific notation', {
  summary: 'Scientific notation writes a number as a × 10<sup>n</sup> with 1 ≤ a < 10. Count how far the decimal point moves.',
  example: '45,000 = <b>4.5 × 10<sup>4</sup></b>. 0.0032 = <b>3.2 × 10<sup>−3</sup></b>.',
  gen() {
    const m = randInt(11, 99) / 10, e = pick([3, 4, 5, 6, 7, -2, -3, -4]);
    const val = m * 10 ** e;
    const show = e > 0 ? commas(Math.round(val)) : val.toFixed(-e + 1);
    const f = (mm, ee) => `${mm} × 10<sup>${neg(ee)}</sup>`;
    return mc(`Write ${show} in scientific notation.`, f(m, e), [f(m, e + 1), f(m, e - 1), f(m, -e), f(r2(m * 10), e - 1)],
      `Move the decimal point ${Math.abs(e)} place${Math.abs(e) > 1 ? 's' : ''} to get ${m}: <b>${f(m, e)}</b>.`);
  },
});
T(8, 'g8-multistep', 'Multi-step equations', {
  quick: false,
  summary: 'Distribute, combine like terms, get the variable on one side, then divide.',
  example: '2(x + 3) = 16 → 2x + 6 = 16 → 2x = 10 → x = <b>5</b>.',
  gen() {
    const a = randInt(2, 6), b = randInt(-8, 9), x = randInt(-6, 10);
    return num(`Solve for x: ${a}(x ${b < 0 ? '−' : '+'} ${Math.abs(b)}) = ${neg(a * (x + b))}`, x,
      `Divide by ${a}: x ${b < 0 ? '−' : '+'} ${Math.abs(b)} = ${neg(x + b)}, so x = <b>${neg(x)}</b>.`);
  },
});
T(8, 'g8-slope', 'Slope', {
  summary: 'Slope = rise over run = (y₂ − y₁) ÷ (x₂ − x₁). Positive slopes go up to the right.',
  example: '(1, 2) and (4, 11): (11 − 2) ÷ (4 − 1) = 9 ÷ 3 = <b>3</b>.',
  gen() {
    const m = nz(-5, 5), x1 = randInt(-5, 5), dx = randInt(1, 5), y1 = randInt(-8, 8);
    const x2 = x1 + dx, y2 = y1 + m * dx;
    return num(`What is the slope of the line through (${neg(x1)}, ${neg(y1)}) and (${neg(x2)}, ${neg(y2)})?`, m,
      `(${neg(y2)} − ${paren(y1)}) ÷ (${neg(x2)} − ${paren(x1)}) = ${neg(y2 - y1)} ÷ ${dx} = <b>${neg(m)}</b>.`);
  },
});
T(8, 'g8-pythag', 'Pythagorean theorem', {
  summary: 'In a right triangle, a² + b² = c², where c is the hypotenuse (the side across from the right angle).',
  example: 'Legs 6 and 8: 36 + 64 = 100, so c = <b>10</b>.',
  gen() {
    const [a, b, c] = pick([[3, 4, 5], [5, 12, 13], [8, 15, 17], [7, 24, 25]]), k = randInt(1, 3);
    if (Math.random() < 0.6) return num(`A right triangle has legs ${a * k} and ${b * k}. How long is the hypotenuse?`, c * k, `${(a * k) ** 2} + ${(b * k) ** 2} = ${(c * k) ** 2}, √${(c * k) ** 2} = <b>${c * k}</b>.`);
    return num(`A right triangle has hypotenuse ${c * k} and one leg ${a * k}. How long is the other leg?`, b * k, `${(c * k) ** 2} − ${(a * k) ** 2} = ${(b * k) ** 2}, √${(b * k) ** 2} = <b>${b * k}</b>.`);
  },
});
T(8, 'g8-functions', 'Evaluating functions', {
  summary: 'f(x) is a rule. To find f(4), replace every x in the rule with 4.',
  example: 'f(x) = 3x − 2 → f(4) = 12 − 2 = <b>10</b>.',
  gen() {
    const m = nz(-6, 6), b = randInt(-10, 10), x = randInt(-5, 8);
    return num(`f(x) = ${poly([m, 'x'], [b, ''])}. What is f(${neg(x)})?`, m * x + b, `${neg(m)} × ${paren(x)} ${b < 0 ? '−' : '+'} ${Math.abs(b)} = <b>${neg(m * x + b)}</b>.`);
  },
});

/* ── Grade 9 · Algebra 1 ── */

T(9, 'a1-bothsides', 'Variables on both sides', {
  summary: 'Collect the variable terms on one side and the numbers on the other, then divide.',
  example: '5x − 4 = 2x + 11 → 3x = 15 → x = <b>5</b>.',
  gen() {
    let a, c; do { a = nz(-8, 9); c = nz(-8, 9); } while (a === c);
    const x = randInt(-8, 10), b = randInt(-15, 15), d = (a - c) * x + b;
    return num(`Solve for x: ${poly([a, 'x'], [b, ''])} = ${poly([c, 'x'], [d, ''])}`, x,
      `${poly([a - c, 'x'])} = ${neg(d - b)}, so x = <b>${neg(x)}</b>.`);
  },
});
T(9, 'a1-systems', 'Systems of equations', {
  quick: false,
  summary: 'Solve two equations together. Add or subtract them to eliminate a variable, then substitute back.',
  example: 'x + y = 10 and x − y = 4: adding gives 2x = 14, so x = <b>7</b> and y = 3.',
  gen() {
    const x = randInt(-5, 12), y = randInt(-5, 12), a = randInt(1, 3), b = randInt(1, 3);
    const askX = Math.random() < 0.5;
    return num(`${poly([a, 'x'], [b, 'y'])} = ${neg(a * x + b * y)} and x − y = ${neg(x - y)}. What is ${askX ? 'x' : 'y'}?`, askX ? x : y,
      `From x − y = ${neg(x - y)}, x = y${x - y === 0 ? '' : ` ${x - y < 0 ? '−' : '+'} ${Math.abs(x - y)}`}. Substitute that into the first equation and solve: y = ${neg(y)}, then x = ${neg(x)}. So ${askX ? 'x' : 'y'} = <b>${neg(askX ? x : y)}</b>.`);
  },
});
T(9, 'a1-factor', 'Factoring quadratics', {
  summary: 'To factor x² + bx + c, find two numbers that multiply to c and add to b.',
  example: 'x² + 7x + 12: 3 × 4 = 12 and 3 + 4 = 7 → <b>(x + 3)(x + 4)</b>.',
  gen() {
    const p = nz(-9, 9); let q; do q = nz(-9, 9); while (q === -p);
    const f = (m, n) => `(x ${m < 0 ? '−' : '+'} ${Math.abs(m)})(x ${n < 0 ? '−' : '+'} ${Math.abs(n)})`;
    return mc(`Factor: ${poly([1, 'x²'], [p + q, 'x'], [p * q, ''])}`, f(p, q), [f(-p, -q), f(p, -q), f(-p, q), f(p + 1, q - 1)],
      `${neg(p)} × ${paren(q)} = ${neg(p * q)} and ${neg(p)} + ${paren(q)} = ${neg(p + q)}: <b>${f(p, q)}</b>.`);
  },
});
T(9, 'a1-roots', 'Solving quadratics by factoring', {
  quick: false,
  summary: 'Factor, then set each factor to zero. (x − 2)(x + 5) = 0 gives x = 2 or x = −5.',
  example: 'x² − x − 12 = 0 → (x − 4)(x + 3) = 0 → x = 4 or x = −3. The larger is <b>4</b>.',
  gen() {
    const r1 = randInt(-9, 9); let r2v; do r2v = randInt(-9, 9); while (r2v === r1);
    const big = Math.max(r1, r2v);
    return num(`What is the <b>larger</b> solution of ${poly([1, 'x²'], [-(r1 + r2v), 'x'], [r1 * r2v, ''])} = 0?`, big,
      `Factor: (x ${r1 < 0 ? '+' : '−'} ${Math.abs(r1)})(x ${r2v < 0 ? '+' : '−'} ${Math.abs(r2v)}) = 0, so x = ${neg(r1)} or x = ${neg(r2v)}. Larger: <b>${neg(big)}</b>.`);
  },
});
T(9, 'a1-intercept', 'Slope-intercept form', {
  summary: 'y = mx + b: m is the slope and b is where the line crosses the y-axis. Find m first, then solve for b with a point.',
  example: 'Through (2, 7) with slope 3: 7 = 3(2) + b → b = <b>1</b>.',
  gen() {
    const m = nz(-5, 5), b = randInt(-10, 10), x1 = randInt(-4, 4); let x2; do x2 = randInt(-4, 6); while (x2 === x1);
    return num(`A line passes through (${neg(x1)}, ${neg(m * x1 + b)}) and (${neg(x2)}, ${neg(m * x2 + b)}). What is its y-intercept?`, b,
      `Slope = ${neg(m)}. Then ${neg(m * x1 + b)} = ${neg(m)}(${neg(x1)}) + b → b = <b>${neg(b)}</b>.`);
  },
});
T(9, 'a1-inequality', 'Solving inequalities', {
  summary: 'Solve like an equation, but when you multiply or divide by a negative number, flip the inequality sign.',
  example: '−2x + 3 > 11 → −2x > 8 → x <b>&lt; −4</b> (flipped).',
  gen() {
    const a = nz(-6, 6), x = randInt(-8, 8), b = randInt(-10, 10), c = a * x + b;
    const s = pick(['<', '>', '≤', '≥']);
    const flip = { '<': '>', '>': '<', '≤': '≥', '≥': '≤' };
    const out = a < 0 ? flip[s] : s;
    const enc = t => t.replace('<', '&lt;').replace('>', '&gt;');
    const opt = sign => `x ${enc(sign)} ${neg(x)}`;
    return mc(`Solve: ${poly([a, 'x'], [b, ''])} ${enc(s)} ${neg(c)}`, opt(out), [opt(flip[out]), `x ${enc(out)} ${neg(-x)}`, `x ${enc(flip[out])} ${neg(-x)}`],
      `${poly([a, 'x'])} ${enc(s)} ${neg(c - b)}; divide by ${neg(a)}${a < 0 ? ' and flip the sign' : ''}: <b>${opt(out)}</b>.`);
  },
});
T(9, 'a1-expand', 'Multiplying binomials', {
  summary: 'Use FOIL: First, Outer, Inner, Last. (x + a)(x + b) = x² + (a + b)x + ab.',
  example: '(x + 2)(x − 5) = x² − 5x + 2x − 10 = <b>x² − 3x − 10</b>.',
  gen() {
    const a = nz(-9, 9), b = nz(-9, 9);
    const P = (s, p) => poly([1, 'x²'], [s, 'x'], [p, '']);
    return mc(`Expand: (x ${a < 0 ? '−' : '+'} ${Math.abs(a)})(x ${b < 0 ? '−' : '+'} ${Math.abs(b)})`, P(a + b, a * b),
      [P(a * b, a + b), P(a - b, a * b), P(a + b, -a * b), P(-(a + b), a * b)],
      `Outer + inner: ${neg(a)} + ${paren(b)} = ${neg(a + b)}; last: ${neg(a)} × ${paren(b)} = ${neg(a * b)}. <b>${P(a + b, a * b)}</b>.`);
  },
});
T(9, 'a1-exponential', 'Exponential growth', {
  summary: 'y = a · bˣ starts at a and multiplies by b each step. b > 1 grows; 0 < b < 1 decays.',
  example: 'y = 5 · 2ˣ at x = 3: 5 × 8 = <b>40</b>.',
  gen() {
    const a = randInt(1, 12), b = randInt(2, 4), x = randInt(1, b === 2 ? 6 : 4);
    return num(`y = ${a} · ${b}<sup>x</sup>. What is y when x = ${x}?`, a * b ** x, `${b}<sup>${x}</sup> = ${b ** x}, × ${a} = <b>${commas(a * b ** x)}</b>.`);
  },
});

/* ── Grade 10 · Geometry ── */

T(10, 'geo-triangle', 'Triangle angle sum', {
  summary: 'The three angles of any triangle add up to 180°.',
  example: 'Angles 48° and 77°: 180 − 48 − 77 = <b>55°</b>.',
  gen() {
    const a = randInt(20, 100), b = randInt(15, 160 - a - 5);
    return num(`Two angles of a triangle are ${a}° and ${b}°. What is the third angle, in degrees?`, 180 - a - b, `180 − ${a} − ${b} = <b>${180 - a - b}°</b>.`);
  },
});
T(10, 'geo-polygon', 'Polygon angles', {
  summary: 'The interior angles of an n-sided polygon add up to (n − 2) × 180°. In a regular polygon, divide by n for each angle.',
  example: 'Hexagon: (6 − 2) × 180 = <b>720°</b>; each angle of a regular hexagon is 720 ÷ 6 = <b>120°</b>.',
  gen() {
    const [n, name] = pick([[5, 'pentagon'], [6, 'hexagon'], [8, 'octagon'], [10, 'decagon'], [12, 'dodecagon'], [9, 'nonagon']]);
    const sum = (n - 2) * 180;
    if (Math.random() < 0.5) return num(`What is the sum of the interior angles of a ${name}, in degrees?`, sum, `(${n} − 2) × 180 = <b>${sum}°</b>.`);
    return num(`What is each interior angle of a regular ${name}, in degrees?`, sum / n, `(${n} − 2) × 180 ÷ ${n} = <b>${sum / n}°</b>.`);
  },
});
T(10, 'geo-sector', 'Arcs and sectors', {
  quick: false,
  summary: 'A sector is a slice of a circle. Its area is (angle ÷ 360) × πr². Arc length is (angle ÷ 360) × 2πr.',
  example: 'Radius 6, angle 90°: area = ¼ × 36π = <b>9π</b>.',
  gen() {
    const r = pick([2, 3, 4, 6, 8, 10, 12]), ang = pick([60, 90, 120, 180, 45, 30]);
    const area = Math.random() < 0.5;
    // exact value of the π coefficient as a fraction
    const pi = (n, d) => { const [a, b] = simp(n, d); return `${a === 1 ? '' : a}π${b === 1 ? '' : `/${b}`}`; };
    const A = [ang * r * r, 360], L = [ang * 2 * r, 360];
    const [n, d] = area ? A : L, [wn, wd] = area ? L : A;
    return mc(`A circle has radius ${r}. What is the ${area ? 'area of a sector' : 'length of an arc'} with a central angle of ${ang}°?`, pi(n, d),
      [pi(wn, wd), pi(2 * n, d), pi(n, 2 * d)],
      `${ang} ÷ 360 = ${frS(ang, 360)} of the ${area ? `area (${r * r}π)` : `circumference (${2 * r}π)`}: <b>${pi(n, d)}</b>.`);
  },
});
T(10, 'geo-similar', 'Similar triangles', {
  summary: 'Similar figures have the same shape. Matching sides share one scale factor: divide a side by its match to find it.',
  example: 'Sides 3 and 5 grow to 9 and ?: the scale factor is 3, so ? = <b>15</b>.',
  gen() {
    const a = randInt(2, 9), b = randInt(3, 12), k = randInt(2, 5);
    return num(`Triangle ABC is similar to triangle DEF. AB = ${a}, BC = ${b}, and DE = ${a * k}. How long is EF?`, b * k, `Scale factor ${a * k} ÷ ${a} = ${k}, so EF = ${b} × ${k} = <b>${b * k}</b>.`);
  },
});
T(10, 'geo-distance', 'Distance formula', {
  summary: 'Distance between two points = √((x₂ − x₁)² + (y₂ − y₁)²). It is the Pythagorean theorem on a grid.',
  example: '(1, 2) to (4, 6): √(9 + 16) = √25 = <b>5</b>.',
  gen() {
    const [a, b, c] = pick([[3, 4, 5], [6, 8, 10], [5, 12, 13], [8, 15, 17]]);
    const x1 = randInt(-6, 6), y1 = randInt(-6, 6), sx = pick([1, -1]), sy = pick([1, -1]);
    const swap = Math.random() < 0.5;
    const x2 = x1 + sx * (swap ? b : a), y2 = y1 + sy * (swap ? a : b);
    return num(`How far apart are (${neg(x1)}, ${neg(y1)}) and (${neg(x2)}, ${neg(y2)})?`, c, `√(${Math.abs(x2 - x1)}² + ${Math.abs(y2 - y1)}²) = √${c * c} = <b>${c}</b>.`);
  },
});
T(10, 'geo-special', 'Special right triangles', {
  summary: '45-45-90: legs x, hypotenuse x√2. 30-60-90: short leg x, long leg x√3, hypotenuse 2x.',
  example: '30-60-90 with short leg 4: hypotenuse <b>8</b>, long leg <b>4√3</b>.',
  gen() {
    const x = randInt(2, 9);
    const kind = randInt(0, 2);
    if (kind === 0) return mc(`A 45-45-90 triangle has legs of ${x}. How long is the hypotenuse?`, `${x}√2`, [`${2 * x}`, `${x}√3`, `${x * x}`], `Hypotenuse = leg × √2 = <b>${x}√2</b>.`);
    if (kind === 1) return mc(`A 30-60-90 triangle has a short leg of ${x}. How long is the hypotenuse?`, `${2 * x}`, [`${x}√3`, `${x}√2`, `${3 * x}`], `Hypotenuse = 2 × short leg = <b>${2 * x}</b>.`);
    return mc(`A 30-60-90 triangle has a short leg of ${x}. How long is the long leg?`, `${x}√3`, [`${2 * x}`, `${x}√2`, `${x}√3 ÷ 2`], `Long leg = short leg × √3 = <b>${x}√3</b>.`);
  },
});
T(10, 'geo-volume', 'Volume of cylinders and cones', {
  quick: false,
  summary: 'Cylinder: V = πr²h. Cone: V = ⅓πr²h (one third of the cylinder with the same base and height).',
  example: 'Cylinder with r = 3, h = 5: π × 9 × 5 = <b>45π</b>.',
  gen() {
    const r = randInt(2, 6), h = pick([3, 6, 9, 12]), cone = Math.random() < 0.4;
    const v = cone ? (r * r * h) / 3 : r * r * h;
    return mc(`What is the volume of a ${cone ? 'cone' : 'cylinder'} with radius ${r} and height ${h}?`, `${v}π`,
      [`${cone ? r * r * h : (r * r * h) / 3}π`, `${2 * r * h}π`, `${r * h}π`],
      `${cone ? '⅓ × ' : ''}π × ${r}² × ${h} = <b>${v}π</b>.`);
  },
});

/* ── Grade 11 · Algebra 2 ── */

T(11, 'a2-logs', 'Logarithms', {
  summary: 'log_b(x) asks "b to what power gives x?" log₂(32) = 5 because 2⁵ = 32.',
  example: 'log₃(81) = <b>4</b>, since 3⁴ = 81.',
  gen() {
    const b = pick([2, 3, 4, 5, 10]), k = b === 2 ? randInt(1, 8) : b === 10 ? randInt(1, 6) : randInt(1, 4);
    const sub = { 2: '₂', 3: '₃', 4: '₄', 5: '₅', 10: '₁₀' }[b];
    return num(`log${sub}(${commas(b ** k)}) = ?`, k, `${b}<sup>${k}</sup> = ${commas(b ** k)}, so the log is <b>${k}</b>.`);
  },
});
T(11, 'a2-expeq', 'Exponential equations', {
  summary: 'Write both sides with the same base, then set the exponents equal.',
  example: '4<sup>x</sup> = 64 → 4<sup>x</sup> = 4<sup>3</sup> → x = <b>3</b>. 8<sup>x</sup> = 2<sup>6</sup> → 2<sup>3x</sup> = 2<sup>6</sup> → x = <b>2</b>.',
  gen() {
    const b = pick([2, 3, 5]), x = randInt(2, b === 2 ? 7 : 4), shift = randInt(0, 3);
    return num(`Solve: ${b}<sup>x ${shift ? `+ ${shift}` : ''}</sup> = ${commas(b ** (x + shift))}`, x,
      `${commas(b ** (x + shift))} = ${b}<sup>${x + shift}</sup>, so x${shift ? ` + ${shift}` : ''} = ${x + shift} → x = <b>${x}</b>.`);
  },
});
T(11, 'a2-ipowers', 'Powers of i', {
  summary: 'i = √−1, and its powers repeat every 4: i, −1, −i, 1. Divide the exponent by 4 and use the remainder.',
  example: 'i<sup>23</sup>: 23 ÷ 4 leaves 3, so i<sup>23</sup> = i³ = <b>−i</b>.',
  gen() {
    const n = randInt(5, 99), cyc = ['1', 'i', '−1', '−i'];
    return mc(`Simplify i<sup>${n}</sup>.`, cyc[n % 4], cyc.filter((_, k) => k !== n % 4), `${n} ÷ 4 leaves ${n % 4}, so i<sup>${n}</sup> = i<sup>${n % 4}</sup> = <b>${cyc[n % 4]}</b>.`);
  },
});
T(11, 'a2-complex', 'Multiplying complex numbers', {
  quick: false,
  summary: 'FOIL like binomials, then replace i² with −1: (a + bi)(c + di) = (ac − bd) + (ad + bc)i.',
  example: '(2 + 3i)(1 − i) = 2 − 2i + 3i − 3i² = 2 + i + 3 = <b>5 + i</b>.',
  gen() {
    const a = nz(-5, 5), b = nz(-5, 5), c = nz(-5, 5), d = nz(-5, 5);
    const z = (re, im) => (im === 0 ? neg(re) : re === 0 ? `${im < 0 ? '−' : ''}${Math.abs(im) === 1 ? '' : Math.abs(im)}i` : `${neg(re)} ${im < 0 ? '−' : '+'} ${Math.abs(im) === 1 ? '' : Math.abs(im)}i`);
    const w = (re, im) => `(${z(re, im)})`;
    return mc(`${w(a, b)}${w(c, d)} = ?`, z(a * c - b * d, a * d + b * c),
      [z(a * c + b * d, a * d + b * c), z(a * c - b * d, a * d - b * c), z(a * c, b * d), z(a * c + b * d, a * d - b * c)],
      `Real: ${neg(a)}·${paren(c)} − ${paren(b)}·${paren(d)} = ${neg(a * c - b * d)}. Imaginary: ${neg(a)}·${paren(d)} + ${paren(b)}·${paren(c)} = ${neg(a * d + b * c)}. <b>${z(a * c - b * d, a * d + b * c)}</b>.`);
  },
});
T(11, 'a2-discriminant', 'The discriminant', {
  summary: 'For ax² + bx + c = 0, the discriminant b² − 4ac tells how many real solutions: positive → 2, zero → 1, negative → 0.',
  example: 'x² + 4x + 4: 16 − 16 = 0 → <b>1</b> real solution.',
  gen() {
    const a = randInt(1, 4), want = randInt(0, 2);
    let b, c, D;
    do { b = randInt(-10, 10); c = randInt(-9, 9); D = b * b - 4 * a * c; } while (Math.sign(D) + 1 !== want);
    const n = D > 0 ? 2 : D === 0 ? 1 : 0;
    return mc(`How many real solutions does ${poly([a, 'x²'], [b, 'x'], [c, ''])} = 0 have?`, String(n), ['0', '1', '2'].filter(x => x !== String(n)),
      `b² − 4ac = ${b * b} − ${4 * a * c} = ${neg(D)}, which is ${D > 0 ? 'positive → <b>2</b>' : D === 0 ? 'zero → <b>1</b>' : 'negative → <b>0</b>'}.`);
  },
});
T(11, 'a2-compose', 'Function composition', {
  summary: 'f(g(x)) means: work out g(x) first, then feed that answer into f.',
  example: 'f(x) = 2x + 1, g(x) = x²: f(g(3)) = f(9) = <b>19</b>.',
  gen() {
    const m = nz(-4, 5), b = randInt(-6, 6), k = randInt(-3, 4), c = randInt(-5, 5);
    const g = x => x * x + c, f = x => m * x + b;
    return num(`f(x) = ${poly([m, 'x'], [b, ''])} and g(x) = ${poly([1, 'x²'], [c, ''])}. What is f(g(${neg(k)}))?`, f(g(k)),
      `g(${neg(k)}) = ${neg(g(k))}, then f(${neg(g(k))}) = <b>${neg(f(g(k)))}</b>.`);
  },
});
T(11, 'a2-sequences', 'Arithmetic and geometric sequences', {
  summary: 'Arithmetic: add the same difference d, aₙ = a₁ + (n − 1)d. Geometric: multiply by the same ratio r, aₙ = a₁ · rⁿ⁻¹.',
  example: '3, 7, 11, …: the 10th term is 3 + 9 × 4 = <b>39</b>.',
  gen() {
    if (Math.random() < 0.55) {
      const a = randInt(-10, 20), d = nz(-6, 9), n = randInt(8, 30);
      return num(`${[0, 1, 2].map(i => neg(a + i * d)).join(', ')}, … What is term ${n}?`, a + (n - 1) * d, `${neg(a)} + (${n} − 1) × ${paren(d)} = <b>${neg(a + (n - 1) * d)}</b>.`);
    }
    const a = randInt(1, 6), r = pick([2, 3, -2]), n = randInt(5, r === 3 ? 7 : 9);
    return num(`${[0, 1, 2].map(i => neg(a * r ** i)).join(', ')}, … What is term ${n}?`, a * r ** (n - 1), `${a} × ${paren(r)}<sup>${n - 1}</sup> = <b>${neg(a * r ** (n - 1))}</b>.`);
  },
});
T(11, 'a2-inverse', 'Inverse functions', {
  summary: 'An inverse undoes the function: if f(a) = b then f⁻¹(b) = a. For a line, swap x and y and solve for y.',
  example: 'f(x) = 3x − 4: f⁻¹(11) solves 3x − 4 = 11, so <b>5</b>.',
  gen() {
    const m = nz(-6, 6), b = randInt(-10, 10), a = randInt(-6, 8);
    return num(`f(x) = ${poly([m, 'x'], [b, ''])}. What is f⁻¹(${neg(m * a + b)})?`, a, `Solve ${poly([m, 'x'], [b, ''])} = ${neg(m * a + b)}: x = <b>${neg(a)}</b>.`);
  },
});

/* ── Grade 12 · Precalculus and Calculus ── */

T(12, 'c-derivative', 'Derivatives of polynomials', {
  summary: 'Power rule: the derivative of axⁿ is n·a·xⁿ⁻¹. Constants disappear. Then plug in the x value.',
  example: 'f(x) = 3x² + 5x: f′(x) = 6x + 5, so f′(2) = <b>17</b>.',
  gen() {
    const a = nz(-4, 5), n = randInt(2, 4), b = randInt(-8, 8), c = randInt(-9, 9), x = randInt(-3, 3);
    const d = n * a * x ** (n - 1) + b;
    return num(`f(x) = ${poly([a, `x<sup>${n}</sup>`], [b, 'x'], [c, ''])}. What is f′(${neg(x)})?`, d,
      `f′(x) = ${poly([n * a, n - 1 === 1 ? 'x' : `x<sup>${n - 1}</sup>`], [b, ''])}, so f′(${neg(x)}) = <b>${neg(d)}</b>.`);
  },
});
T(12, 'c-trig', 'Exact trig values', {
  summary: 'Memorize the unit circle: sin 30° = ½, sin 45° = √2/2, sin 60° = √3/2; cosine runs the other way; tan = sin ÷ cos.',
  example: 'cos 60° = <b>½</b>. tan 45° = <b>1</b>.',
  gen() {
    const V = { 0: ['0', '1', '0'], 30: ['1/2', '√3/2', '√3/3'], 45: ['√2/2', '√2/2', '1'], 60: ['√3/2', '1/2', '√3'], 90: ['1', '0', 'undefined'] };
    const ang = pick([30, 45, 60, 0, 90, 30, 60]), f = randInt(0, 2), name = ['sin', 'cos', 'tan'][f];
    const ans = V[ang][f];
    return mc(`${name}(${ang}°) = ?`, ans, ['1/2', '√3/2', '√2/2', '√3', '1', '0', '√3/3'].filter(x => x !== ans).sort(() => Math.random() - 0.5),
      `From the unit circle, ${name}(${ang}°) = <b>${ans}</b>.`);
  },
});
T(12, 'c-radians', 'Degrees and radians', {
  summary: '180° = π radians. Multiply degrees by π/180 to get radians; multiply radians by 180/π to get degrees.',
  example: '135° × π/180 = <b>3π/4</b>.',
  gen() {
    const deg = pick([30, 45, 60, 90, 120, 135, 150, 210, 225, 240, 270, 300, 315, 330]);
    const [n, d] = simp(deg, 180);
    const rad = (a, b) => `${a === 1 ? '' : a}π${b === 1 ? '' : `/${b}`}`;
    if (Math.random() < 0.5) {
      return mc(`Convert ${deg}° to radians.`, rad(n, d), [rad(d, n), rad(...simp(deg, 360)), rad(...simp(deg + 30, 180))], `${deg} × π/180 = <b>${rad(n, d)}</b>.`);
    }
    return num(`Convert ${rad(n, d)} radians to degrees.`, deg, `${rad(n, d)} × 180/π = <b>${deg}°</b>.`);
  },
});
T(12, 'c-limits', 'Limits by factoring', {
  quick: false,
  summary: 'If plugging in gives 0/0, factor and cancel the common factor, then plug in again.',
  example: 'lim x→3 of (x² − 9)/(x − 3) = lim (x + 3) = <b>6</b>.',
  gen() {
    const a = nz(-6, 6), b = randInt(-5, 5);
    // (x − a)(x + b) / (x − a) → x + b at x = a
    return num(`lim<sub>x→${neg(a)}</sub> of (${poly([1, 'x²'], [b - a, 'x'], [-a * b, ''])}) ÷ (${poly([1, 'x'], [-a, ''])}) = ?`, a + b,
      `Factor the top: (${poly([1, 'x'], [-a, ''])})(${poly([1, 'x'], [b, ''])}). Cancel, then plug in: ${neg(a)} + ${paren(b)} = <b>${neg(a + b)}</b>.`);
  },
});
T(12, 'c-integral', 'Definite integrals', {
  quick: false,
  summary: 'Find an antiderivative (∫xⁿ dx = xⁿ⁺¹/(n + 1)), then subtract: F(b) − F(a).',
  example: '∫₀² 3x² dx = [x³]₀² = 8 − 0 = <b>8</b>.',
  gen() {
    const k = randInt(1, 4), m = randInt(1, 4), c = randInt(0, 5);
    // ∫0..k of (3m x² + 2c x) dx = m k³ + c k²
    return num(`∫<sub>0</sub><sup>${k}</sup> (${poly([3 * m, 'x²'], [2 * c, 'x'])}) dx = ?`, m * k ** 3 + c * k * k,
      `Antiderivative ${poly([m, 'x³'], [c, 'x²'])}; at ${k}: ${m * k ** 3 + c * k * k}, at 0: 0. Answer <b>${m * k ** 3 + c * k * k}</b>.`);
  },
});
T(12, 'c-series', 'Infinite geometric series', {
  summary: 'If |r| < 1, a + ar + ar² + … adds up to a ÷ (1 − r).',
  example: '8 + 4 + 2 + 1 + …: a = 8, r = ½, sum = 8 ÷ ½ = <b>16</b>.',
  gen() {
    const [rn, rd] = pick([[1, 2], [1, 3], [1, 4], [2, 3], [1, 5]]), a = rd ** 2 * randInt(1, 4);
    const sum = (a * rd) / (rd - rn);
    return num(`Find the sum: ${a} + ${(a * rn) / rd} + ${frS(a * rn * rn, rd * rd)} + …`, fracText(a * rd, rd - rn),
      `a = ${a}, r = ${fr(rn, rd)}: ${a} ÷ (1 − ${fr(rn, rd)}) = <b>${frS(a * rd, rd - rn)}</b>${Number.isInteger(sum) ? '' : ''}.`);
  },
});
T(12, 'c-combinations', 'Combinations', {
  summary: 'Choosing r items from n when order doesn\'t matter: C(n, r) = n! ÷ (r!(n − r)!).',
  example: 'C(5, 2) = 120 ÷ (2 × 6) = <b>10</b>.',
  gen() {
    const n = randInt(5, 12), r = randInt(2, Math.min(4, n - 2));
    let c = 1; for (let i = 0; i < r; i++) c = (c * (n - i)) / (i + 1);
    return num(`How many ways can you choose ${r} people from a group of ${n}? (Order doesn't matter.)`, c, `C(${n}, ${r}) = <b>${c}</b>.`);
  },
});

/* ───────────── lookups ───────────── */

export const topicsFor = g => TOPICS.filter(t => t.grade === g);
export const findTopic = id => TOPICS.find(t => t.id === id);

// Course names shown under each grade.
export const GRADE_COURSES = { 9: 'Algebra 1', 10: 'Geometry', 11: 'Algebra 2', 12: 'Precalc · Calc' };
