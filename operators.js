'use strict';

const operators = [
  {
    name: 'Camping is skill', art: 'camp', role: 'The wildcard', color: '#78f6c0',
    bio: 'Benches twice his body weight. Carries the squad on Monday. Spends the next five days trying to assassinate someone with a smoke grenade.',
    stats: [['Grip strength', 10], ['Accuracy', 10], ['Consistency', 1]],
    loadout: 'Carbine + creatine', skill: 'Hit a new PR',
    lines: ['One warm-up game. Then I’m off to the gym.', 'I’m playing for fun. Stop checking my K/D.', 'Nobody move. This counts as a set.']
  },
  {
    name: 'Private Tug', art: 'tug', role: 'Acting regional commander', color: '#79cbff',
    bio: 'Wants to be party leader. Needs his lumbar cushion. Has serious concerns about the new font on the scoreboard.',
    stats: [['Leadership ambition', 10], ['Constructive criticism', 2], ['Tolerance for change', 0]],
    loadout: 'Flat white + clipboard', skill: 'Propose a change',
    lines: ['Who moved my chair?', 'Can we take this firefight offline?', 'I’ve put fifteen minutes in for a quick debrief.', 'Promote me. I’ve made a spreadsheet.']
  },
  {
    name: 'Anne Flank', art: 'anne', role: 'Explosive hospitality', color: '#ffac59',
    bio: 'Delighted to be here. He usually turns up when you need backup. Occasionally he turns up at a different pub with a JOKR and a new sworn enemy.',
    stats: [['Team spirit', 10], ['Sense of direction', 2], ['Willingness to scrap', 10]],
    loadout: 'RPG + a pint of lager', skill: 'Take it outside',
    lines: ['Who ordered a round? I brought rockets.', 'I’ve got your back! Which building are you in?', 'Did that man just look at our squad?', 'One pint. One fight. Home by ten.']
  }
];
const restDay = {
  ...operators[0], art: 'holiday', role: 'On a five-day deload', color: '#ff95ce',
  bio: 'Yesterday he wiped a squad with one magazine. Today he’s teaching a rubber duck to deadlift. You get the same answer either way. “Trust me.”',
  stats: [['Grip strength', 10], ['Objective time', 0], ['Holiday allowance', 10]],
  loadout: 'Dumbbell + emotional support duck', skill: 'Train the duck',
  lines: ['Can the duck get a revive?', 'Sorry lads. Leg day.', 'I’ve brought my own flotation device.']
};
const formation = $('.formation');
let chosen = 1;
let resting = false;
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
const profile = index => index === 0 && resting ? restDay : operators[index];

function artwork(art, special = false) {
  return `<span class="portrait ${art}${special ? ' special' : ''}">
    <img alt="" src="ops/${art}${special ? '-alt' : ''}.webp">
    <i class="glint"></i><i class="vapor"></i><i class="vapor second"></i>
  </span>`;
}

formation.innerHTML = operators.map((op,i) => `
  <button class="fighter" data-id="${i}" style="--ink:${op.color}" aria-label="Select ${op.name}">
    ${artwork(op.art)}
    <span class="plate">${op.name}</span>
  </button>`).join('');
const fighters = [...formation.children];
let speakerIndex = 1;
const quoteIndex = [0,0,0];
let reaction;
let currentPose;
function resetPose() {
  clearTimeout(reaction);
  // A pending alternate still belongs to its detached wrapper.
  if (currentPose?.special.isConnected) currentPose.special.replaceWith(currentPose.base);
  currentPose = null;
}
function react(i) {
  resetPose();
  if (reducedMotion.matches || quoteIndex[i] < 2) return;
  const base = fighters[i].querySelector('.portrait');
  const op = profile(i);
  const wrapper = document.createElement('span');
  wrapper.innerHTML = artwork(op.art,true);
  const special = wrapper.firstElementChild;
  const pose = {base, special};
  currentPose = pose;
  reaction = setTimeout(async () => {
    try {
      await special.querySelector('img').decode();
      if (currentPose !== pose || !base.isConnected || dialog.open || reducedMotion.matches) return;
      base.replaceWith(special);
      reaction = setTimeout(resetPose, 2100);
    } catch { /* Leave the base pose in place if the alternate fails to load. */ }
  }, 180);
}
function chatter(i) {
  const box = $('.banter');
  const op = profile(i);
  box.dataset.who = i;
  box.style.setProperty('--ink', op.color);
  box.textContent = op.lines[quoteIndex[i]++ % op.lines.length];
  box.getAnimations().forEach(a => { a.currentTime = 0; });
  speakerIndex = i;
  react(i);
}
chatter(1);
for (const [i, fighter] of fighters.entries()) {
  fighter.onclick = () => { beep(); showOperator(i); };
  fighter.onpointerenter = e => { if (e.pointerType === 'mouse') chatter(i); };
  fighter.onfocus = () => { if (fighter.matches(':focus-visible')) chatter(i); };
}
setInterval(() => {
  if (dialog.open || document.hidden || formation.matches(':hover, :focus-within') ||
      reducedMotion.matches) return;
  chatter((speakerIndex + 1) % 3);
}, 6300);

const games = [
  ['Co-op horror', 'Private Tug has requested a risk assessment.'],
  ['Kart racing', 'Anne has challenged the safety car to a fight.'],
  ['Survival crafting', 'Camping is skill built a gym. We still have no roof.'],
  ['A farming sim', 'Private Tug wants quarterly yield forecasts.'],
  ['Anything with teams', 'Anne has joined the other one.'],
  ['A fighting game', 'Camping is skill is doing the inputs in real life.'],
  ['A cosy fishing game', 'Anne has equipped the RPG.']
];
let gameIndex = Math.floor(Math.random()*games.length);
let vetoes = 0;
function gameNight() {
  gameIndex = (gameIndex + 1 + Math.floor(Math.random()*(games.length-1))) % games.length;
  const [game, reason] = games[gameIndex];
  const joke = vetoes === 3 ? discover('veto', 'Unanimous decision. Two hours in voice chat and nobody launches a game.') : reason;
  panel('What are we playing?', `
    <div class="roll"><h3>${vetoes===3 ? 'Absolutely nothing' : game}</h3>
    <p role="status">${joke}</p></div>
    <button class="big gold" id="veto">${vetoes===3 ? 'Reopen negotiations' : 'Veto & roll again'}</button>`);
  $('#veto').onclick = () => { vetoes = (vetoes+1)%4; beep(); gameNight(); };
}
$('#dice').onclick = () => { vetoes=0; beep(); gameNight(); };

const roster = operators.map((op,i) => `
  <button class="slot" data-slot="${i}" style="--ink:${op.color}" aria-pressed="false">
    <span><img src="ops/${op.art}.webp" alt=""></span>${op.name}
  </button>`).join('');

let actionCount = 0;
let savedOperator = null;
try {
  const saved = localStorage.getItem('tcz-operator');
  if (['0','1','2'].includes(saved)) savedOperator = Number(saved);
  resting = localStorage.getItem('tcz-holiday') === 'yes';
} catch { /* No storage required. */ }

function updateLobby() {
  const first = profile(0);
  fighters[0].querySelector('.portrait').outerHTML = artwork(first.art);
  fighters[0].style.setProperty('--ink',first.color);
  fighters.forEach((f,i) => f.classList.toggle('picked', savedOperator === i));
  if (savedOperator !== null) chatter(savedOperator);
}
updateLobby();

function showOperator(index) {
  chosen = index;
  if (!dialog.open || !dialog.classList.contains('selection')) {
    panel('Pick a founder', `
      <div class="select-stage">
        <div class="showcase">
          <div class="radar"></div>
          <div class="scan"></div>
          <button id="model" aria-label="Trigger founder special"></button>
          <div id="effects" aria-hidden="true"></div>
          <span class="rank">TCZ <b id="number"></b> / 03</span>
          <div class="comms" role="status"></div>
        </div>
        <div class="brief"></div>
      </div>
      <div class="roster" role="group" aria-label="Founders">
        <button class="cycle" data-step="-1" aria-label="Previous operator">‹</button>
        ${roster}
        <button class="cycle" data-step="1" aria-label="Next operator">›</button>
      </div>`);
    dialog.classList.add('selection');
    $('.roster').onclick = e => {
      const btn = e.target.closest('button');
      if (!btn) return;
      beep();
      showOperator(btn.hasAttribute('data-step') ? (chosen + Number(btn.dataset.step) + 3) % 3 : Number(btn.dataset.slot));
    };
    $('#model').onclick = perform;
    let startX;
    $('.showcase').onpointerdown = e => { startX = e.clientX; };
    $('.showcase').onpointerup = e => {
      if (Math.abs(e.clientX - startX) > 60) {
        showOperator((chosen + (e.clientX > startX ? 2 : 1)) % 3);
        const block = event => event.stopImmediatePropagation();
        const stage = $('.showcase');
        stage.addEventListener('click',block,{capture:true,once:true});
        setTimeout(() => stage.removeEventListener('click',block,true),300);
      }
    };
  }
  actionCount = 0;
  renderProfile();
  const slot = $('.slot[data-slot="' + index + '"]');
  slot.focus({preventScroll:true});
  $('.window').scrollTop = 0;
}
function renderProfile() {
  const op = profile(chosen);
  dialog.style.setProperty('--ink',op.color);
  $('#number').textContent = '0'+(chosen+1);
  $('#model').innerHTML = artwork(op.art);
  const nextPose = new Image();
  nextPose.src = 'ops/' + op.art + '-alt.webp';
  $('#model').setAttribute('aria-label', op.name + ' · ' + op.skill);
  $('#effects').replaceChildren();
  $('.comms').textContent = '“' + op.lines[0] + '”';
  $('.slot img').src = 'ops/' + profile(0).art + '.webp';
  $('.slot').style.setProperty('--ink',profile(0).color);
  document.querySelectorAll('.slot').forEach((el,i) => el.setAttribute('aria-pressed',i===chosen));
  $('.brief').innerHTML = `
    <div class="role">${op.role}</div>
    <h3>${op.name}</h3>
    <p>${op.bio}</p>
    <div class="ratings">${op.stats.map(([name,value],i)=>`
      <div class="rating">
        <span>${name}</span>
        <span class="meter" aria-hidden="true"><i style="--level:${value*10}%;--delay:${i*80}ms"></i></span>
        <b>${value}<span class="sr"> out of 10</span></b>
      </div>`).join('')}
    </div>
    <div class="gear"><small>Loadout</small> ${chosen === 2 ? '<button id="drink">RPG + a pint of lager</button>' : op.loadout}</div>
    <div class="moves">
      <button id="ability">${op.skill}</button>
      ${chosen===0 ? '<button id="mode">' + (resting ? 'Go sweaty' : 'Rest day') + '</button>' : ''}
    </div>
    <button class="big gold" id="lock">Lock in${chosen === 0 && !resting ? ' • Sweat mode' : ''}</button>`;
  $('#ability').onclick = perform;
  if ($('#drink')) $('#drink').onclick = () => {
    $('.comms').textContent = discover('drink','Another pint? That’s a strange way to reload.');
    $('#drink').textContent = 'RPG + an empty glass';
  };
  if ($('#mode')) $('#mode').onclick = () => {
    resting = !resting;
    actionCount = 0;
    renderProfile();
    $('#mode').focus({preventScroll:true});
    $('.comms').textContent = resting ? '“It’s a recovery week. Get in the pool.”' : '“Right. Headset on. Nobody talk.”';
    beep(resting ? 660 : 160,resting ? 140 : 850);
  };
  $('#lock').onclick = () => {
    savedOperator = chosen;
    try {
      localStorage.setItem('tcz-operator',String(chosen));
      localStorage.setItem('tcz-holiday',resting ? 'yes' : 'no');
    } catch { /* Keep selection in memory. */ }
    updateLobby();
    dialog.close();
    notify(op.name + ' locked in. ' + ['Spotter required.', 'Meeting invite sent.', 'Round’s on you.'][chosen]);
    beep(350,1080);
  };
}

// A triggered pose, one-shot pixel burst and a different incident report per tap.
const moves = {
  camp: ['PERSONAL BEST', 'Bench pressed a teammate. Revive unsuccessful.', 'New PR. Still refuses to carry the bomb.', 'Five sets of ten. All ten were excuses.'],
  holiday: ['DUCK DAY', 'The duck just outscored Private Tug.', 'New personal best. One length of the paddling pool.', 'Duck promoted. Private Tug has filed an appeal.'],
  tug: ['CHANGE DENIED', 'This could have been an email.', 'Motion to replace my chair rejected. Unanimously. By me.', 'I’ve promoted myself pending an independent review by myself.'],
  anne: ['ROUND TWO', 'That’s the third pub this week.', 'I said I’d buy a round. I didn’t say what calibre.', 'The bouncer has requested a ceasefire.']
};
function perform() {
  const op = profile(chosen);
  const [stamp,...lines] = moves[op.art];
  const egg = {tug:'board',anne:'brawl',holiday:'duck'}[op.art];
  const quote = lines[actionCount++ % lines.length];
  $('.comms').textContent = egg ? discover(egg,quote) : quote;
  if (!egg) beep(100,300);
  $('#model').innerHTML = artwork(op.art,true);
  if (matchMedia('(max-width:760px)').matches) $('.window').scrollTop = 0;
  const fx = $('#effects');
  fx.innerHTML = '<strong>' + stamp + '</strong>';
  if (reducedMotion.matches) return;
  const radius = fx.clientWidth * .42;
  for (let i=0;i<22;i++) {
    const bit = document.createElement('i');
    const angle = Math.random() * Math.PI * 2;
    const distance = 55 + Math.random() * radius;
    const x = Math.cos(angle)*distance, y = Math.sin(angle)*distance;
    bit.className = op.art;
    fx.append(bit);
    bit.animate([
      {transform:'translate(0,0)',opacity:0},
      {transform:`translate(${x*.6}px,${y*.6-32}px) rotate(60deg)`,opacity:1,offset:.25},
      {transform:`translate(${x}px,${y+115}px) rotate(260deg)`,opacity:0}
    ],{duration:600+Math.random()*490,easing:'ease-out'}).onfinish=()=>bit.remove();
  }
}

document.addEventListener('keydown',e => {
  if (!dialog.open || !dialog.classList.contains('selection') || e.ctrlKey || e.altKey || e.metaKey) return;
  let index;
  if (e.key === 'ArrowRight') index = (chosen+1)%3;
  else if (e.key === 'ArrowLeft') index = (chosen+2)%3;
  else if (/^[123]$/.test(e.key)) index = Number(e.key)-1;
  else return;
  e.preventDefault();
  beep();
  showOperator(index);
});
