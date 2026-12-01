// Concept Vault: review every math concept K–12. Refresher → five-question vault → gems and credits.
import { Classroom, creditsFor, creditCap, gradeLabel, fmtNum } from './classroom.js';
import { $, $$, esc, pick, shuffle, store, Sfx, buzz, confetti, toast, gradePicker, show, muteButton } from './kit.js';
import { topicsFor, findTopic, sameNum, GRADE_COURSES } from './mathlib.js';

Classroom.init({ id: 'concept-vault', subject: 'math', title: 'Concept Vault' });
const db = store('conceptvault');
const state = {
  grade: db.get('grade', null),
  gems: db.get('gems', {}), // { topicId: 0..3 }
  mixed: db.get('mixed', {}), // { grade: best correct out of 10 }
};
const save = () => Object.entries(state).forEach(([k, v]) => db.set(k, v));

const VAULT_Q = 5, MIXED_Q = 10;
const gemsFor = (correct, total) => {
  const k = correct / total;
  return k === 1 ? 3 : k >= 0.8 ? 2 : k >= 0.6 ? 1 : 0;
};
const gemRow = n => `<span class="gemrow" aria-label="${n} of 3 gems">${[0, 1, 2].map(i => `<i class="${i < n ? 'on' : ''}"></i>`).join('')}</span>`;

/* ───────────── home ───────────── */

function renderMap() {
  const g = state.grade;
  const map = $('[data-map]');
  if (g == null) { map.hidden = true; return; }
  map.hidden = false;
  const topics = topicsFor(g);
  const got = topics.reduce((n, t) => n + (state.gems[t.id] || 0), 0);
  const pct = Math.round((got / (topics.length * 3)) * 100);
  $('[data-map-title]').textContent = `${gradeLabel(g)}${GRADE_COURSES[g] ? ` · ${GRADE_COURSES[g]}` : ''}`;
  const mastered = topics.filter(t => state.gems[t.id] === 3).length;
  $('[data-map-sub]').textContent = `${mastered} of ${topics.length} concepts mastered · up to ${fmtNum(creditCap(g))} credits per full round`;
  $('[data-ring-fg]').style.strokeDasharray = `${pct} 100`;
  $('[data-ring-text]').textContent = `${pct}%`;
  // Suggest the weakest concept you've tried, or the first untried one.
  const next = topics.find(t => !state.gems[t.id]) || [...topics].sort((a, b) => (state.gems[a.id] || 0) - (state.gems[b.id] || 0))[0];
  $('[data-vaults]').innerHTML = topics.map((t, i) => {
    const n = state.gems[t.id] || 0;
    return `
      <button type="button" class="vault${n === 3 ? ' vault--done' : ''}${t === next && n < 3 ? ' vault--next' : ''}" data-topic="${t.id}">
        <span class="vault__num">${String(i + 1).padStart(2, '0')}</span>
        <span class="vault__title">${esc(t.title)}</span>
        ${gemRow(n)}
        ${t === next && n < 3 ? '<span class="vault__tag">Up next</span>' : ''}
      </button>`;
  }).join('');
  $$('[data-topic]').forEach(b => b.addEventListener('click', () => openLesson(b.dataset.topic)));
  const best = state.mixed[g];
  $('[data-mixed] b').textContent = best != null ? `Mixed Review Vault · best ${best}/10` : 'Mixed Review Vault';
}

gradePicker($('[data-grades]'), {
  selected: state.grade,
  labels: GRADE_COURSES,
  onPick: g => { state.grade = g; save(); renderMap(); Sfx.tick(); $('[data-map]').scrollIntoView({ behavior: 'smooth', block: 'start' }); },
});
muteButton($('[data-mute]'));
Classroom.mount($('[data-classroom]'));
$$('[data-go]').forEach(b => b.addEventListener('click', () => { if (b.dataset.go === 'home') renderMap(); show(b.dataset.go); }));

/* ───────────── refresher ───────────── */

let lessonTopic = null;
function openLesson(id) {
  const t = findTopic(id);
  lessonTopic = t;
  $('[data-lesson-crumb]').textContent = `${gradeLabel(t.grade)} · ${gemsText(state.gems[t.id] || 0)}`;
  $('[data-lesson-title]').textContent = t.title;
  $('[data-lesson-summary]').innerHTML = t.summary;
  $('[data-lesson-example]').innerHTML = t.example;
  const sample = t.gen();
  $('[data-lesson-try]').innerHTML = `<b>Warm-up:</b> ${sample.q} <details><summary>Show answer</summary>${sample.explain}</details>`;
  show('lesson');
}
const gemsText = n => (n ? `${n} gem${n > 1 ? 's' : ''}` : 'not cracked yet');
$('[data-crack]').addEventListener('click', () => startQuiz([lessonTopic], VAULT_Q, 'vault'));
$('[data-mixed]').addEventListener('click', () => startQuiz(topicsFor(state.grade), MIXED_Q, 'mixed'));

/* ───────────── quiz ───────────── */

let Q = null;
function startQuiz(topics, total, kind) {
  // Mixed review spreads questions across topics before repeating any.
  const order = kind === 'mixed' ? shuffle(topics).concat(shuffle(topics)).slice(0, total) : Array(total).fill(topics[0]);
  Q = { topics, total, kind, order, i: 0, correct: 0, results: [], started: performance.now(), grade: topics[0].grade };
  $('[data-quiz-crumb]').textContent = kind === 'mixed' ? `Mixed Review · ${gradeLabel(Q.grade)}` : topics[0].title;
  show('quiz');
  ask();
}

function ask() {
  const t = Q.order[Q.i];
  let p = t.gen();
  for (let k = 0; k < 5 && Q.results.some(r => r.q === p.q); k++) p = t.gen();
  Q.cur = { ...p, topic: t };
  Q.locked = false;
  $('[data-tumblers]').innerHTML = Array.from({ length: Q.total }, (_, i) => `<span class="${i < Q.results.length ? (Q.results[i].ok ? 'ok' : 'no') : i === Q.i ? 'now' : ''}"></span>`).join('');
  $('[data-q-topic]').textContent = `Question ${Q.i + 1} of ${Q.total}${Q.kind === 'mixed' ? ` · ${t.title}` : ''}`;
  $('[data-q]').innerHTML = p.q;
  $('[data-feedback]').innerHTML = '';
  $('[data-feedback]').className = 'feedback';
  $('[data-next]').hidden = true;
  const typed = p.kind !== 'choice';
  $('[data-typed]').hidden = !typed;
  $('[data-choices]').hidden = typed;
  if (typed) {
    const inp = $('[data-typed] input');
    inp.value = '';
    inp.disabled = false;
    $('[data-typed] button').disabled = false;
    setTimeout(() => inp.focus(), 60);
  } else {
    $('[data-choices]').innerHTML = p.choices.map((c, i) => `<button type="button" class="choice" data-c="${i}">${c}</button>`).join('');
    $$('[data-c]').forEach(b => b.addEventListener('click', () => check(p.choices[+b.dataset.c], b)));
  }
}

$('[data-typed]').addEventListener('submit', e => {
  e.preventDefault();
  const v = e.target.ans.value.trim();
  if (!v) return;
  check(v);
});

function check(value, btn) {
  if (Q.locked) return;
  Q.locked = true;
  const p = Q.cur;
  const ok = p.kind === 'choice' ? value === p.a : sameNum(value, p.a);
  if (ok) Q.correct++;
  Q.results.push({ ok, q: p.q });
  if (p.kind === 'choice') {
    $$('[data-c]').forEach(b => {
      b.disabled = true;
      if (p.choices[+b.dataset.c] === p.a) b.classList.add('is-right');
    });
    if (!ok) btn.classList.add('is-wrong');
  } else {
    $('[data-typed] input').disabled = true;
    $('[data-typed] button').disabled = true;
  }
  const fb = $('[data-feedback]');
  fb.className = `feedback feedback--${ok ? 'ok' : 'no'}`;
  fb.innerHTML = `<b>${ok ? pick(['Click! Tumbler set.', 'Correct!', 'Nailed it.', 'Yes!']) : `Not quite. The answer is ${p.kind === 'choice' ? p.a : esc(p.a.replace(/-/g, '−'))}.`}</b><p>${p.explain}</p>`;
  ok ? Sfx.good(Q.correct) : Sfx.bad();
  buzz(ok ? 12 : [30, 40, 30]);
  $$('[data-tumblers] span')[Q.i].className = ok ? 'ok' : 'no';
  const nx = $('[data-next]');
  nx.hidden = false;
  nx.textContent = Q.i + 1 < Q.total ? 'Next question' : 'Open the vault';
  nx.focus();
}

$('[data-next]').addEventListener('click', () => {
  Q.i++;
  if (Q.i < Q.total) ask();
  else finish();
});
$('[data-quit]').addEventListener('click', () => {
  if (Q.results.length && !confirm('Leave this vault? Answers so far won\'t count.')) return;
  renderMap();
  show('home');
});

/* ───────────── result ───────────── */

function finish() {
  const seconds = (performance.now() - Q.started) / 1000;
  const g = Q.grade;
  // A single-concept vault is half a round of credits; Mixed Review is a full round.
  const full = creditsFor({ grade: g, correct: Q.correct, answered: Q.total, target: Q.total });
  const credits = Q.kind === 'mixed' ? full : Math.round(full / 2);
  const s = Classroom.record({ grade: g, correct: Q.correct, answered: Q.total, target: Q.total, seconds, mode: Q.kind, credits });
  let title, sub, gems = 0, prev = 0;
  if (Q.kind === 'vault') {
    const t = Q.topics[0];
    prev = state.gems[t.id] || 0;
    gems = gemsFor(Q.correct, Q.total);
    state.gems[t.id] = Math.max(prev, gems);
    title = gems ? 'Vault cracked!' : 'The vault held';
    sub = t.title;
  } else {
    state.mixed[g] = Math.max(state.mixed[g] || 0, Q.correct);
    gems = gemsFor(Q.correct, Q.total);
    title = gems ? 'Mixed vault cracked!' : 'The mixed vault held';
    sub = `Mixed Review · ${gradeLabel(g)}`;
  }
  save();
  $('[data-door]').className = `door${gems ? ' door--open' : ''}`;
  $('[data-r-title]').textContent = title;
  $('[data-r-sub]').textContent = sub;
  $('[data-r-gems]').innerHTML = gemRow(gems);
  $('[data-r-score]').textContent = `${Q.correct}/${Q.total}`;
  $('[data-r-credits]').textContent = `+${fmtNum(s.credits)}`;
  let note = gems === 3 ? 'Perfect: concept mastered. ' : gems ? `${Q.total - Q.correct} missed. Get every question right for 3 gems. ` : 'Read the refresher and try again; 3 of 5 cracks the door. ';
  if (Q.kind === 'vault' && gems > prev && prev > 0) note += `Up from ${prev} gem${prev > 1 ? 's' : ''}. `;
  if (Q.kind === 'vault') note += 'Single vaults earn half a round of credits; Mixed Review earns a full round.';
  $('[data-r-note]').textContent = note;
  $('[data-review-lesson]').hidden = Q.kind !== 'vault';
  show('result');
  if (gems) { Sfx.win(); if (gems === 3) confetti({ colors: ['#ffd77a', '#b28bff', '#7cf3ff', '#ff7ad9'] }); }
  if (Q.kind === 'vault') {
    const topics = topicsFor(g);
    if (topics.every(t => state.gems[t.id] === 3) && gems === 3) setTimeout(() => toast(`🏆 Every ${gradeLabel(g)} concept mastered!`), 700);
  }
}

$('[data-retry]').addEventListener('click', () => startQuiz(Q.topics, Q.total, Q.kind));
$('[data-review-lesson]').addEventListener('click', () => openLesson(Q.topics[0].id));

/* ───────────── boot ───────────── */

renderMap();
show('home');
