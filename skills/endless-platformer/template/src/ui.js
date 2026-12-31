// Menus and HUD. Names come from other people, so they always pass through esc().
import './style.css';
import { Snd } from './sound.js';
import { me, board, join, game, event, phase, now, cleanName, shared } from './net.js';
import { bestRun, counts } from './runs.js';
import { listenInput } from './input.js';
import { RUN, SCORE } from './config.js';
import { WORDS } from './words.js';

export const $ = i => document.getElementById(i),
  calm = matchMedia('(prefers-reduced-motion:reduce)').matches,
  touch = matchMedia('(pointer:coarse)').matches;
export const S = {
  state: 'menu',
  hp: 3,
  score: 0,
  dist: 0,
  items: 0,
  stomps: 0,
  bonuses: 0,
  streak: 0,
  time: 0,
  power: 0,
  run: null,
};
const esc = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';'),
  n = x => Number(x).toLocaleString('en');
const flame = on =>
  `<svg viewBox="0 0 10 14" class="${on ? '' : 'off'}"><path d="M5 0C7 4 10 6 10 9.500A5 4.500 0 0 1 0 9.500C0 7 3 5 5 0Z" fill="#f2744e"/><path d="M5 6C6 8 7.500 9 7.500 10.500A2.500 2.300 0 0 1 2.500 10.500C2.500 9 4 8 5 6Z" fill="#ffd978"/></svg>`;
const star =
    '<svg viewBox="0 0 18 18" role="img" aria-label="Winning place"><path d="M9 1l2.500 5.200 5.700.7-4.200 3.900 1.100 5.700L9 13.700l-5.100 2.800L5 10.800.800 6.900l5.700-.7z" fill="#ffd978"/></svg>',
  wins = r => r <= (event?.winners || 0);
const row = (p, extra = '') =>
  `<li class="${wins(p.rank) ? 'win ' : ''}${p.me ? 'me ' : ''}${extra}"><span>${p.rank}</span><span>${esc(p.name)}${wins(p.rank) ? star : ''}</span><span>${n(p.score)}</span></li>`;
// Times show in the event's time zone, or in the player's own when there is no event
// Shifting the time and printing it as UTC also works for part-hour offsets, such as 5.75
const zone = event ? 'UTC' : undefined,
  local = at => new Date(at + (event ? event.utcOffsetHours * 36e5 : 0));
const when = at =>
  local(at).toLocaleString('en', {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
    timeZone: zone,
  });
const runRow = (r, i, latest) =>
  `<li class="run ${r.number === latest ? 'me' : ''}"><span>${i + 1}</span><span>${when(r.at)}${counts(r, event) ? '' : ' <small>practice</small>'}</span><span>${r.dist} m</span><span>${n(r.score)}</span></li>`;
const left = ms => {
  const h = Math.ceil(ms / 36e5);
  return h > 48 ? Math.ceil(h / 24) + ' days' : h > 1 ? h + ' hours' : 'less than an hour';
};
// Shown wherever scores are listed when the browser refuses to save them, so nobody is promised a score that will vanish
const NOT_KEPT = 'Not saved: this list is lost when you close or reload the page.';
export const comboOf = s => Math.min(SCORE.comboMax, 1 + Math.floor(s / SCORE.comboEvery));
export const UI = {
  act: {},
  latest: 0,
  clean: cleanName,
  hud() {
    $('hp').innerHTML = Array.from({ length: RUN.flames }, (_, i) => flame(i < S.hp)).join('');
    $('hp').setAttribute('aria-label', `${S.hp} of ${RUN.flames} flames`);
    this.score();
  },
  score() {
    const t = n(S.score) + `<small>${S.dist} m</small>`;
    if (t !== this.t) $('score').innerHTML = this.t = t;
    const c = comboOf(S.streak) * (S.power > 0 ? 2 : 1);
    if (c !== this.c) {
      this.c = c;
      $('combo').textContent = '×' + c;
      $('combo').className = c > 1 ? '' : 'off';
    }
    $('power').hidden = S.power <= 0;
    if (S.power > 0) $('power').firstChild.style.width = (S.power / RUN.powerSecs) * 100 + '%';
  },
  mute() {
    const m = me.mute;
    Snd.mute(m);
    $('mute').setAttribute('aria-label', m ? 'Turn sound on' : 'Turn sound off');
    $('mute').innerHTML =
      `<svg viewBox="0 0 20 20" fill="currentColor"><path d="M2 7h4l5-4v14l-5-4H2z"/>${m ? '<path d="M13 7l5 6M18 7l-5 6" stroke="currentColor" stroke-width="2"/>' : '<path d="M13 6q3 4 0 8M15.500 4q5 6 0 12" fill="none" stroke="currentColor" stroke-width="2"/>'}</svg>`;
  },
  show(html, cls = '') {
    $('panel').className = cls;
    $('panel').innerHTML = '<div>' + html + '</div>';
    $('panel').hidden = false;
    $('panel').scrollTop = 0;
    $('hud').hidden = $('pad').hidden = $('power').hidden = true;
    $('tip').textContent = '';
    $('card').className = '';
    this.focus();
  },
  focus() {
    // Inside another page, a browser refuses focus until the player has touched the game
    if (self === top || navigator.userActivation?.hasBeenActive)
      ($('panel').querySelector('input:placeholder-shown') || $('panel').querySelector('.go')).focus({
        preventScroll: true,
        focusVisible: false,
      });
  },
  hide() {
    $('panel').hidden = true;
    $('hud').hidden = $('pad').hidden = false;
    document.activeElement?.blur();
  },
  // What the event is doing now, in one sentence. Empty when there is no event
  note() {
    const m = this.eventNote();
    return m ? `<p>${esc(m)}</p>` : '';
  },
  eventNote() {
    if (!event) return '';
    const end = Date.parse(event.end),
      last = local(end - 1).toLocaleDateString('en', { month: 'long', day: 'numeric', timeZone: zone }),
      ph = phase();
    return ph === 'before'
      ? `Starts in ${left(Date.parse(event.start) - now())}. Runs until then are practice.`
      : ph === 'open'
        ? `${event.message ? event.message + '. ' : ''}Ends ${last}, ${left(end - now())} left.`
        : `This event ended on ${last}. Runs are now just for fun.`;
  },
  // The box beside the menu: your best runs, or the shared leaderboard when there is a score server
  boardBox() {
    const runs = me.runs,
      all = runs.length
        ? `<button class="go alt small" data-a="runs">${runs.length === 1 ? 'See my run' : `See all ${n(runs.length)} runs`}</button>`
        : '';
    if (shared)
      return `<div class="board"><div id="board" aria-live="polite"><h3>Leaderboard</h3><p>Loading scores…</p></div>${all}</div>`;
    return `<div class="board" id="board"><h3>My best runs</h3>${this.note()}${
      runs.length
        ? `${me.kept ? '' : `<p>${NOT_KEPT}</p>`}<ol>${runs
            .slice(0, 5)
            .map((r, i) => runRow(r, i, this.latest))
            .join('')}</ol>${all}`
        : '<p>No runs yet. Your scores will be listed here.</p>'
    }</div>`;
  },
  async fillBoard() {
    if (!shared) return;
    const b = await board(),
      el = $('board');
    if (!el) return;
    if (!b) {
      el.innerHTML = '<h3>Leaderboard</h3><p>The leaderboard can’t be reached.</p>';
      return;
    }
    const over = event && phase() === 'over';
    el.innerHTML = `<h3>${over ? 'Final leaderboard' : 'Leaderboard'}</h3>${this.note()}${b.top.length ? `<ol>${b.top.map(p => row(p)).join('')}${b.me && b.me.rank > 10 ? row(b.me, 'gap') : ''}</ol>` : '<p>No scores yet. Be the first on the board.</p>'}${over && b.me && wins(b.me.rank) ? `<p class="won">You finished in the top ${event.winners}! Player code: <b>${esc(me.id.slice(0, 6))}</b></p>` : ''}`;
  },
  // Every attempt, best first, under a card made to be shared as a screenshot
  runs() {
    const b = bestRun(me.runs, event);
    if (!b) return this.menu();
    this.show(
      `<div class="best"><p class="who">${esc(b.name || me.name)}</p><p>${counts(b, event) ? 'Best run' : 'Best practice run'}</p><div class="score">${n(b.score)}</div>
   <dl><dt>Distance</dt><dd>${b.dist} m</dd><dt>${WORDS.item}</dt><dd>${b.items}</dd><dt>Stomps</dt><dd>${b.stomps}</dd><dt>Played</dt><dd>${when(b.at)}</dd></dl><p class="what">${esc(game.title)}</p></div>
   <div class="log"><h2>My runs</h2><p>${n(me.runs.length)} ${me.runs.length === 1 ? 'run' : 'runs'}, highest score first. ${me.kept ? 'Saved in this browser only.' : NOT_KEPT}</p><ol tabindex="0" aria-label="All runs">${me.runs.map((r, i) => runRow(r, i, this.latest)).join('')}</ol><div class="row"><button class="go" data-a="play">Run again</button><button class="go alt" data-a="menu">Menu</button></div></div>`,
      'menu runs',
    );
  },
  // The hero, running on the spot. main.js supplies the drawing: every frame side by side
  heroHtml() {
    const h = this.hero;
    return h
      ? `<div class="hero" aria-hidden="true" style="--w:${h.w};--h:${h.h};--frames:${h.frames};background-image:url(${h.src})"></div>`
      : '';
  },
  menu() {
    this.show(
      `<div>${this.heroHtml()}<h1>${esc(game.title)}</h1>${game.subtitle ? `<p class="sub">${esc(game.subtitle)}</p>` : ''}<p>${esc(game.intro)}</p>
  <div id="f"><label for="nick">Nickname</label><input id="nick" maxlength="12" autocomplete="off" spellcheck="false" placeholder="Up to 12 letters" value="${esc(me.name)}"><p id="err" role="alert"></p><button class="go">Start running</button></div>
  <p id="keys" style="margin-top:16px"><b>Arrows</b> or <b>A D</b> run, <b>Space</b> jump, <b>X</b> dash, <b>P</b> pause</p></div>${this.boardBox()}`,
      'menu',
    );
    this.fillBoard();
    // Not a <form>: a page embedded without permission for forms never receives the submit event
    const b = $('f').querySelector('button');
    const go = async () => {
      if (b.disabled) return;
      b.disabled = true;
      Snd.start();
      const m = await join(this.clean($('nick').value));
      if (m) {
        $('err').textContent = m;
        b.disabled = false;
        return;
      }
      this.act.play();
    };
    b.onclick = go;
    $('nick').onkeydown = e => {
      // Safari reports the Enter that confirms a Korean, Japanese or Chinese word only by its key code, 229
      if (e.key === 'Enter' && !e.isComposing && e.keyCode !== 229) go();
    };
  },
  pause() {
    this.show(
      `<h2>Paused</h2><p>The mist is waiting too.</p><div class="row"><button class="go" data-a="resume">Resume</button><button class="go alt" data-a="menu">Quit run</button></div>`,
      'mid',
    );
  },
  over(newBest, place, logged) {
    this.show(
      `<div><h2>${newBest ? 'New best run' : 'Run over'}</h2><p class="sub" lang="${WORDS.lang}">${newBest ? WORDS.best : WORDS.done}</p><div class="score">${n(S.score)}</div><dl><dt>Distance</dt><dd>${S.dist} m</dd><dt>${WORDS.item}</dt><dd>${S.items}</dd><dt>Stomps</dt><dd>${S.stomps}</dd><dt>Best combo</dt><dd>×${comboOf(S.maxStreak)}</dd></dl><p id="place" role="status">${logged.kept ? `Run ${n(logged.number)}: number ${n(logged.place)} of your ${n(logged.total)} ${logged.total === 1 ? 'run' : 'runs'}.` : 'This page can’t save scores. Take a screenshot now.'}</p><div class="row"><button class="go" data-a="play">Run again</button><button class="go alt" data-a="menu">Menu</button></div></div>${this.boardBox()}`,
      'menu',
    );
    // A player still pressing Space must not skip this screen
    $('panel').inert = true;
    document.activeElement?.blur(); // inert alone lets go of the focused button a moment too late
    setTimeout(() => {
      $('panel').inert = false;
      this.focus();
    }, 600);
    if (shared)
      place.then(r => {
        const p = $('place');
        if (p)
          p.textContent =
            r.status === 'ranked'
              ? `You are number ${r.rank} on the leaderboard.`
              : r.status === 'practice'
                ? 'Practice run: the event isn’t open right now.'
                : r.status === 'rejected'
                  ? 'The server didn’t accept this score.'
                  : r.saved
                    ? 'No connection. Your score is saved and will be sent next time.'
                    : me.kept
                      ? 'Saved on this device.'
                      : 'Not saved. Take a screenshot now.';
        this.fillBoard();
      });
  },
  card(t) {
    const c = $('card');
    c.className = '';
    c.innerHTML = t.name + (t.sub ? `<small lang="${WORDS.lang}">${t.sub}</small>` : '');
    void c.offsetWidth;
    c.className = 'on';
    clearTimeout(this.ct);
    this.ct = setTimeout(() => (c.className = ''), 2600);
  },
  say(t, ms = 3000) {
    $('tip').textContent = t;
    clearTimeout(this.tt);
    this.tt = setTimeout(() => ($('tip').textContent = ''), ms);
  },
};
export const listen = pause => {
  $('panel').onclick = e => {
    const b = e.target.closest('[data-a]');
    if (b) UI.act[b.dataset.a]();
  };
  $('stop').onclick = pause;
  $('mute').onclick = () => {
    me.save('mute', !me.mute);
    UI.mute();
    $('mute').blur();
  };
  listenInput({ playing: () => S.state === 'play', pause });
};
