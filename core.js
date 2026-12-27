'use strict';

const $ = selector => document.querySelector(selector);
const dialog = $('dialog');
const content = $('#content');

const shame = [
  ['01', 'Private Tug', 'Paused a private match to deliver feedback on the way Anne said “left”.'],
  ['02', 'Anne Flank', 'Challenged a bloke to a 1v1. He was on our team. We lost him to another clan.'],
  ['03', 'Camping is skill', 'Went 41–2 on Monday. Spent Tuesday to Saturday trying to land a quad bike on a roof.']
];
const eggs = {
  veto: ['Motion carried', 'Reject the game night suggestion three times.'],
  drink: ['Gamer juice', 'Order a drink in Anne’s loadout.'],
  sun: ['Night shift', 'Tap the TCZ wordmark to turn out the lights.'],
  brand: ['Free loot', 'Who brought a spare controller?'],
  ping: ['Lag switch', 'Double-check your ping.'],
  health: ['Respawn pending', 'Run out of lives.'],
  falseStart: ['Premature celebration', 'Ready up. Ignore the instructions.'],
  anthem: ['TCZ Radio', 'Inspect the stamp on your application decision.'],
  board: ['Hostile takeover', 'Suggest a change to Private Tug.'],
  brawl: ['Barred for life', 'Let Anne settle the matter outside.'],
  duck: ['Rest day', 'Find the duck and put it to work.'],
  code: ['Cheat detected', 'Try the classic cheat code on the pad below.']
};
const total = Object.keys(eggs).length;
const saveKey = 'tcz-v1';
let best = 0;
const found = new Set();
try {
  const saved = JSON.parse(localStorage.getItem(saveKey));
  if (Number.isSafeInteger(saved?.best) && saved.best > 0) best = saved.best;
  for (const id of Object.keys(eggs)) if (saved?.eggs?.includes(id)) found.add(id);
} catch { /* Storage is optional. */ }
function save() {
  try {
    localStorage.setItem(saveKey, JSON.stringify({best, eggs: [...found]}));
  } catch { /* Keep this session playable in private browsing. */ }
}
function score() {
  $('#score').textContent = found.size + '/' + total;
  $('.count').setAttribute('aria-label', found.size + ' of ' + total + ' Easter eggs found');
  document.body.classList.toggle('champion', found.size === total);
}
score();

let sound;
const speaker = $('#sound');
function beep(hz = 420, end = 640) {
  if (speaker.getAttribute('aria-pressed') !== 'true') return;
  const tone = sound.createOscillator();
  const gain = sound.createGain();
  const now = sound.currentTime;
  tone.type = 'square';
  tone.frequency.setValueAtTime(hz, now);
  tone.frequency.exponentialRampToValueAtTime(end, now + .09);
  gain.gain.setValueAtTime(.035, now);
  gain.gain.exponentialRampToValueAtTime(.0001, now + .13);
  tone.connect(gain).connect(sound.destination);
  tone.start();
  tone.stop(now + .14);
}
speaker.onclick = () => {
  if (!window.AudioContext) return notify('No sound card detected. Try blowing on the cartridge.');
  sound ??= new AudioContext();
  sound.resume();
  speaker.setAttribute('aria-pressed', speaker.getAttribute('aria-pressed') !== 'true');
  beep();
};

let toastTimer;
function notify(message) {
  clearTimeout(toastTimer);
  $('#toast').textContent = message;
  toastTimer = setTimeout(() => { $('#toast').textContent = ''; }, 3500);
}
function discover(id, message) {
  const fresh = !found.has(id);
  if (fresh) {
    found.add(id);
    save();
    score();
  }
  beep(fresh ? 540 : 280, fresh ? 1350 : 140);
  const title = found.size === total && fresh ? total + '/' + total + ' • Golden controller unlocked!' : eggs[id][0];
  const text = fresh ? title + ' — ' + message : message;
  if (!dialog.open) notify(text);
  return text;
}

function panel(title, html, official = false) {
  dialog.classList.remove('selection');
  dialog.classList.toggle('paper', official);
  $('#toast').textContent = '';
  $('#heading').textContent = title;
  content.innerHTML = html;
  if (!dialog.open) dialog.showModal();
  $('.window').scrollTop = 0;
  $('#close').focus();
}
const rows = data => data.map(([a,b]) => '<div class="row">' + a + '<span>' + b + '</span></div>').join('');
const record = () => best ? best + ' ms' : 'Unranked';

const kit = [
  ['trio.png','Founders avatar', '360 × 360'],
  ['founders.jpg','Founders banner', '1500 × 650'],
  ['tcz.svg','TCZ wordmark', 'SVG'],
  ['tcz-mono.svg','TCZ monochrome', 'SVG']
];
// Only fixed copy goes into templates. The applicant’s alias is always plain text.
const assignments = {
  entry: 'The door has been reassigned to you. Private Tug will provide cover from the loadout menu.',
  support: 'You are responsible for capturing B. An induction will be arranged once we establish where it is.',
  corner: 'Your request for a corner conflicts with an existing tenancy held by Camping is skill. You have been allocated the stairs.',
  comms: 'Your duties include identifying whose smoke alarm has been beeping since February.'
};
const rulings = {
  defuse: ['Rejected', 'Your intention to play the objective exceeds the operational requirements of this squad.'],
  clip: ['Shortlisted', 'Please supply footage of a successful 360. The board will also accept footage of a 180 played twice.'],
  mute: ['Approved', 'Muting three dead teammates demonstrates precisely the level of independent judgement we require.'],
  save: ['Deferred', 'We received the same explanation from Private Tug. Please submit a different excuse.']
};
function review(event) {
  event.preventDefault();
  const alias = $('#callsign').value.trim();
  const [stamp, verdict] = rulings[$('#response').value];
  const assignment = assignments[$('#assignment').value];
  panel('Selection Board', $('#ruling').innerHTML, true);
  $('#alias').textContent = alias;
  $('#stamp').textContent = stamp;
  $('#stamp').classList.toggle('approved', stamp === 'Approved');
  $('#stamp').setAttribute('aria-label', stamp + ' · Inspect decision stamp');
  $('#verdict').textContent = verdict;
  $('#reason').textContent = (stamp === 'Approved' ? '' : 'Should your appointment proceed, please note the following. ') + assignment;
  $('#stamp').onclick = () => {
    const message = discover('anthem', 'The board has released the pre-match briefing.');
    panels.anthem();
    $('#briefing').textContent = message;
  };
}
const anthemControls = '<audio controls aria-label="TCZ Anthem" preload="none" src="anthem.mp3"></audio>';
function playAnthem() {
  const track = content.querySelector('audio');
  const signal = $('#signal');
  track.volume = 0.35;
  track.onplaying = () => { signal.textContent = 'On air'; };
  track.onpause = () => { signal.textContent = track.ended ? 'Over and out' : 'Paused'; };
  track.onwaiting = () => { signal.textContent = 'Tuning in…'; };
  track.onerror = () => { signal.textContent = 'Signal lost. Reopen to retry.'; };
  track.play().catch(() => {
    if (!track.error) signal.textContent = 'Press play to tune in';
  });
}

const panels = {
  apply() {
    panel('Recruitment Office', $('#application').innerHTML, true);
    $('#enlist').onsubmit = review;
  },
  anthem() {
    panel('TCZ Radio', `
      <p id="briefing">The board has released the pre-match briefing.</p>
      <section class="radio">
        <img src="kit/trio.png" alt="">
        <div>
          <small id="signal" role="status">Tuning in…</small>
          <h3>TCZ Anthem</h3>
        </div>
        ${anthemControls}
      </section>
      <small>Headphones recommended. Private Tug has been asked to stop singing over it.</small>
    `);
    playAnthem();
  },
  kit() {
    panel('TCZ • Clan Kit', '<img class="crest" src="kit/trio.png" alt="The three TCZ founders">' +
      '<p>Pick a graphic to download.</p>' +
      kit.map(([file, label, size]) => '<a class="row" href="kit/' + file + '" download="TCZ-' + file + '">' +
        label + '<span>' + size + ' ↓</span></a>').join('') +
      [...operators,restDay].map(op => '<a class="row" href="ops/' + op.art + '.webp" download="TCZ-' + op.art + '.webp">' +
        op.name + (op === restDay ? ' · Rest day' : '') + '<span>WebP ↓</span></a>').join(''));
  },
  founders() {
    showOperator(savedOperator ?? 1);
  },
  shame() {
    panel('Hall of Shame', shame.map(([rank,name,crime]) =>
      '<h3>#' + rank + ' • ' + name + '</h3><p>' + crime + '</p>').join('') +
      '<small>Appeals must be submitted via fax.</small>');
  },
  patch() {
    panel('Patch Notes', '<h3>v1.3.0 • Cameras off</h3>' +
      '<p>All three founders have gone undercover. Ready Up now plays the anthem. Tug is still trying to drink through the mask.</p>' +
      '<h3>v1.2.0 • Founders’ edition</h3>' +
      '<p>Three founders. Twelve secrets. Still no agreement on what to play.</p>' +
      '<h3>v1.1.0 • Recruitment open</h3>' +
      '<p>Opened applications for party members. Selection now takes longer than matchmaking.</p>' +
      '<p>Added a ninth egg. The Selection Board denies all knowledge of it.</p>' +
      '<h3>v1.0.0 • We bought a domain</h3>' +
      '<p>Added a website so the clan finally has something to defend.</p>' +
      '<p>Reduced the cost of joining TCZ to one functioning microphone. Requirement waived on appeal.</p>' +
      '<p>Hid eight eggs in the lobby. Management has already forgotten where.</p>' +
      '<h3>Known issue</h3><p>“One last game” still takes four hours.</p>' +
      '<button class="big gold" data-panel="kit">Get Clan Graphics</button>');
  },
  stats() {
    panel('TCZ • Clan Stats', '<p>Verified by a bloke in voice chat.</p>' + rows([
      ['Founders','3 / 3'], ['Games agreed on','0'], ['Active brain cells','1 (on loan)'], ['Win rate','Rounding error'], ['Hours in queue','4,206'],
      ['Games installed','486'], ['“Five more minutes”','9,001'], ['Your best reaction',record()],
      ['Your eggs',found.size + ' / ' + total]
    ]));
  },
  eggs() {
    panel('Easter Eggs • ' + found.size + '/' + total, Object.entries(eggs).map(([id,[name,hint]]) =>
      id === 'anthem' && found.has(id) ?
        '<button class="row found" data-panel="anthem"><svg aria-hidden="true"><use href="#egg"/></svg>TCZ Radio · Play anthem</button>' :
      '<div class="row ' + (found.has(id) ? 'found' : 'locked') + '"><svg aria-hidden="true"><use href="#egg"/></svg>' +
      (found.has(id) ? name : hint) + '</div>').join('') +
      '<div class="pad">' + ['↑','↓','←','→','B','A'].map(key =>
        '<button data-key="' + key + '">' + key + '</button>').join('') + '</div>' +
      '<p id="combo" role="status">' + (found.size === total ? 'You found them all. The golden controller is yours.' : '↑ ↑ ↓ ↓ ← → ← → B A') + '</p>');
  },
  game() {
    panel('Ready Up', '<p>When it turns green, tap or press Space.</p>' +
      '<button class="game big gold">Start Round</button><div class="row">Personal best<span id="best">' +
      record() + '</span></div><div id="result" role="status"></div>' +
      '<div class="row">TCZ Anthem<small id="signal" role="status">Tuning in…</small></div>' +
      anthemControls);
    playAnthem();
    $('.game').onclick = play;
    $('.game').focus();
  }
};
document.addEventListener('click', event => {
  const button = event.target.closest('[data-panel]');
  if (button) {
    beep();
    panels[button.dataset.panel]();
  }
});
$('#close').onclick = () => dialog.close();
dialog.onclick = e => { if (e.target === dialog) dialog.close(); };
dialog.onclose = () => {
  dialog.classList.remove('selection');
  clearTimeout(roundTimer);
  content.querySelector('audio')?.pause();
  combo = '';
  content.replaceChildren();
};

let roundTimer;
let start;
function play() {
  const target = $('.game');
  const result = $('#result');
  if (target.classList.contains('waiting')) {
    clearTimeout(roundTimer);
    result.textContent = discover('falseStart', 'Too early. You flashbanged yourself.');
  } else if (target.classList.contains('go')) {
    const ms = Math.max(1, Math.round(performance.now() - start));
    const rank = ms < 180 ? 'Reported for cheating.' : ms < 330 ? 'You’re carrying tonight.' :
      ms < 600 ? 'Squad average. Welcome aboard.' : 'Are you playing by post?';
    result.textContent = ms + ' ms — ' + rank;
    if (!best || ms < best) {
      best = ms;
      save();
      $('#best').textContent = record();
    }
    beep(350, 880);
  } else {
    result.textContent = '';
    target.className = 'game big waiting';
    target.textContent = 'Wait for green…';
    roundTimer = setTimeout(() => {
      target.className = 'game big go';
      target.textContent = 'GO!';
      start = performance.now();
    }, 1400 + Math.random() * 2600);
    return;
  }
  target.className = 'game big gold';
  target.textContent = 'Try Again';
}

const cheat = '↑↑↓↓←→←→ba';
let combo = '';
function input(key) {
  combo = (combo + key.toLowerCase()).slice(-cheat.length);
  if (combo === cheat) {
    combo = '';
    const message = discover('code', 'God mode enabled. Aim still terrible.');
    if ($('#combo')) $('#combo').textContent = message;
  } else if ($('#combo')) {
    $('#combo').textContent = combo.toUpperCase().split('').join(' ');
    beep();
  }
}
content.addEventListener('click', e => { if (e.target.dataset.key) input(e.target.dataset.key); });
document.addEventListener('keydown', e => {
  if (e.repeat || e.altKey || e.ctrlKey || e.metaKey) return;
  if ($('.game') && e.code === 'Space' && !e.target.closest('audio')) {
    e.preventDefault();
    play();
    return;
  }
  if (dialog.open && !$('#combo')) return;
  const arrow = {ArrowUp:'↑', ArrowDown:'↓', ArrowLeft:'←', ArrowRight:'→'}[e.key];
  if (arrow || /^[ab]$/i.test(e.key)) input(arrow || e.key);
});

$('#brand').onclick = () => {
  panels.kit();
  content.querySelector('p').textContent = discover('brand', 'Clan graphics unlocked. Take the lot.');
};
$('#lights').onclick = () => {
  const night = $('main').classList.toggle('night');
  $('#lights').setAttribute('aria-pressed', night);
  discover('sun', night ? 'Just one more game.' : 'Wait, is that the sun coming up?');
};
$('#ping').onclick = () => {
  const lag = $('#ping span').textContent === '69 ms';
  $('#ping span').textContent = lag ? '999 ms' : '69 ms';
  discover('ping', lag ? 'Someone’s downloading a 90 GB update.' : 'Nice.');
};
const hearts = [...document.querySelectorAll('#health svg')];
let lives = hearts.length;
$('#health').onclick = () => {
  if (!lives) return;
  hearts[--lives].classList.add('empty');
  $('#health').setAttribute('aria-label', lives + ' lives');
  if (lives) return beep(340, 90);
  discover('health', 'Killed by fall damage in the main menu.');
  setTimeout(() => {
    lives = hearts.length;
    hearts.forEach(heart => heart.classList.remove('empty'));
    $('#health').setAttribute('aria-label', 'Three lives');
  }, 2400);
};
for (let i = 0; i < 28; i++) {
  const spark = document.createElement('i');
  const size = i % 3 + 2;
  Object.assign(spark.style, {width: size + 'px', height: size + 'px', left: Math.random() * 100 + '%',
    top: (i % 2 ? Math.random() * 22 : 76 + Math.random() * 24) + '%', animationDelay: -Math.random() * 6 + 's'});
  $('#sparks').append(spark);
}
