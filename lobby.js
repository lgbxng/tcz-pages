'use strict';

const $ = selector => document.querySelector(selector);
const dialog = $('dialog');
const content = $('#content');

// Fictional handles and the clan's proudest moments. Edit these together.
const squad = [
  ['Sir Lagsalot', 'Plays three seconds in the future. Still misses.'],
  ['Microwave', 'Has a mechanical keyboard and a family of six on open mic.'],
  ['DadBod420', 'Calls everyone “one shot” including the tank.'],
  ['AFKathy', 'Went to put the kettle on in March.'],
  ['FriendlyFire', 'The reason we turned it off.']
];
const shame = [
  ['01', 'FriendlyFire', 'Wiped the squad during the tutorial.'],
  ['02', 'Sir Lagsalot', 'Lost a 1v1 to a disconnected player.'],
  ['03', 'Microwave', 'Gave a 14-minute pep talk on mute.']
];
const eggs = {
  knight: ['Sir Mute', 'The knight is trying to say something.'],
  drink: ['Gamer juice', 'He left his drink unattended.'],
  sun: ['Night shift', 'Find the biggest light switch in the valley.'],
  brand: ['Free loot', 'Who brought a spare controller?'],
  ping: ['Lag switch', 'Double-check your ping.'],
  health: ['Respawn pending', 'Run out of lives.'],
  falseStart: ['Premature celebration', 'Ready up. Ignore the instructions.'],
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
  const title = found.size === total && fresh ? '8/8 • Golden controller unlocked!' : eggs[id][0];
  const text = fresh ? title + ' — ' + message : message;
  if (!dialog.open) notify(text);
  return text;
}

function panel(title, html) {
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
  ['crest.webp','Transparent crest', '768 × 768'],
  ['avatar.png','Profile picture', '400 × 400'],
  ['banner.jpg','Clan banner', '1500 × 650'],
  ['tcz.svg','TCZ wordmark', 'SVG'],
  ['tcz-mono.svg','TCZ monochrome', 'SVG']
];
const panels = {
  kit() {
    panel('TCZ • Clan Kit', '<img class="crest" src="kit/crest.webp" alt="TCZ knight crest">' +
      '<p>Pick a graphic to download.</p>' +
      kit.map(([file, label, size]) => '<a class="row" href="kit/' + file + '" download="TCZ-' + file + '">' +
        label + '<span>' + size + ' ↓</span></a>').join(''));
  },
  squad() {
    panel('The Squad', squad.map(([name,bio]) => '<h3>[TCZ] ' + name + '</h3><p>' + bio + '</p>').join('') +
      '<button class="big gold" data-panel="kit">Get Clan Graphics</button>');
  },
  shame() {
    panel('Hall of Shame', shame.map(([rank,name,crime]) =>
      '<h3>#' + rank + ' • ' + name + '</h3><p>' + crime + '</p>').join('') +
      '<small>Appeals must be submitted via fax.</small>');
  },
  patch() {
    panel('Patch Notes', '<h3>v1.0.0 • We bought a domain</h3>' +
      '<p>Added a website so the clan finally has something to defend.</p>' +
      '<p>Reduced the cost of joining TCZ to one functioning microphone. Requirement waived on appeal.</p>' +
      '<p>Hid eight eggs in the lobby. Management has already forgotten where.</p>' +
      '<h3>Known issue</h3><p>“One last game” still takes four hours.</p>' +
      '<button class="big gold" data-panel="kit">Get Clan Graphics</button>');
  },
  stats() {
    panel('TCZ • Clan Stats', '<p>Verified by a bloke in voice chat.</p>' + rows([
      ['Active brain cells','1 (on loan)'], ['Win rate','Rounding error'], ['Hours in queue','4,206'],
      ['Shots hit','Both of them'], ['“He’s one!” calls','9,001'], ['Your best reaction',record()],
      ['Your eggs',found.size + ' / ' + total]
    ]));
  },
  eggs() {
    panel('Easter Eggs • ' + found.size + '/' + total, Object.entries(eggs).map(([id,[name,hint]]) =>
      '<div class="row ' + (found.has(id) ? 'found' : 'locked') + '"><svg aria-hidden="true"><use href="#egg"/></svg>' +
      (found.has(id) ? name : hint) + '</div>').join('') +
      '<div class="pad">' + ['↑','↓','←','→','B','A'].map(key =>
        '<button data-key="' + key + '">' + key + '</button>').join('') + '</div>' +
      '<p id="combo" role="status">' + (found.size === total ? 'You found them all. The golden controller is yours.' : '↑ ↑ ↓ ↓ ← → ← → B A') + '</p>');
  },
  game() {
    panel('Ready Up', '<p>TCZ tryouts. Tap the button when it turns green. You can also use Space.</p>' +
      '<button class="game big gold">Start Round</button><div class="row">Personal best<span id="best">' +
      record() + '</span></div><div id="result" role="status"></div>');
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
  clearTimeout(roundTimer);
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
  if ($('.game') && e.code === 'Space') {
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
const quotes = ['“Can you hear me now?”', '“I said push. Why did you all push?”', '“My mum needs the internet.”'];
let line = 0;
$('#knight').onclick = () => discover('knight', quotes[line++ % quotes.length]);
$('#drink').onclick = () => discover('drink', '+5 stamina. −10 minutes until the next toilet break.');
$('#sun').onclick = () => {
  const night = $('.scene').classList.toggle('night');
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
