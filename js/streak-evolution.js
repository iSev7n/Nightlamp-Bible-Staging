// Visual rewards only: the existing consecutive-day counter is authoritative.
// A partially read day never advances the evolution. Tier 0 is the original flame.
const palettes = [
  ['First Light', '#ffa379', '#ffe0a0', '#f59e42'],
  ['Blue Embers', '#75baff', '#d9f6ff', '#3388ef'],
  ['Golden Embers', '#ffcf78', '#fff4b8', '#d99823'],
  ['Rising Embers', '#ff9657', '#ffedba', '#e64b2b'],
  ['Violet Flame', '#bf98ff', '#f2ddff', '#8c55e8'],
  ['Emerald Flame', '#68e3ad', '#d9ffe8', '#259c72'],
  ['Crimson Flame', '#ff7791', '#ffd3bd', '#cf3157'],
  ['Silver Flame', '#cbd5e8', '#ffffff', '#8393bc'],
  ['Rose Gold', '#ffa8b5', '#ffe9ce', '#d47799'],
  ['Sapphire Flame', '#6d91ff', '#c7e8ff', '#3856d6'],
  ['Sunrise', '#ffb16d', '#fff0ba', '#e65d70'],
  ['Jade Glow', '#83e7be', '#efffd1', '#259778'],
  ['Amethyst', '#c6a6f5', '#fce8ff', '#7952b8'],
  ['Ocean Glass', '#6adfeb', '#d4ffff', '#2379ad'],
  ['Copper Spark', '#e7a075', '#ffe0a8', '#b95a33'],
  ['Pearl Light', '#f0e9da', '#ffffff', '#b8a8bc'],
  ['Orchid Glow', '#e79cf9', '#ffe6fa', '#ab49bc'],
  ['Arctic Flame', '#a8dffc', '#f5ffff', '#5399c4'],
  ['Honey Glow', '#f3c263', '#fff5c4', '#ad831e'],
  ['Ruby Spark', '#f36f79', '#ffe3d6', '#b82c4d'],
  ['Mint Aurora', '#a1f0cc', '#e8ffff', '#379eae'],
  ['Twilight', '#a79be8', '#f2d2fb', '#6464c5'],
  ['Amber Star', '#ffc47e', '#ffefab', '#cd7441'],
  ['Turquoise Fire', '#68dfd0', '#defcf1', '#218c9b'],
  ['Pink Dawn', '#ffb8db', '#fff1d6', '#d86ea9'],
  ['Indigo Sky', '#839bff', '#dddfff', '#5445c9'],
  ['Evergreen', '#83cc92', '#e8ffc4', '#458159'],
  ['Lavender Light', '#dad0ff', '#fff1ff', '#8d7fc9'],
  ['Coral Flame', '#ffa29b', '#ffebc7', '#e05b65'],
  ['Aquamarine', '#8be8e3', '#e2ffff', '#3ea2ba'],
  ['Topaz Fire', '#f0b565', '#fff1bc', '#c67d3e'],
  ['Moonlight', '#c3d2ff', '#f7f9ff', '#7a8cbf'],
  ['Magenta Spark', '#ee8acb', '#ffdafa', '#bd438c'],
  ['Spring Light', '#c8e88c', '#efffd0', '#78a43a'],
  ['Cerulean Glow', '#79c6ff', '#e1f4ff', '#387bd0'],
  ['Garnet Fire', '#e68b9d', '#ffe2c5', '#a74363'],
  ['Opal Flame', '#aee5ef', '#fff0ff', '#97a5ed'],
  ['Saffron Light', '#f3d36c', '#fffacb', '#c89b36'],
  ['Lilac Mist', '#d8b6f5', '#fdf0fb', '#9270cf'],
  ['Seafoam', '#9be5cb', '#f0ffe9', '#469ca0'],
  ['Autumn Flame', '#f2a36b', '#ffe0aa', '#ab5c47'],
  ['Starlit Blue', '#8facf5', '#edf6ff', '#5b6bce'],
  ['Peach Blossom', '#fac3aa', '#fff0d7', '#e080a0'],
  ['Verdant Light', '#a3dfad', '#f0ffd8', '#459d73'],
  ['Nebula', '#bd9bf0', '#ffd7f5', '#7456bc'],
  ['Candle Gold', '#ffe0a2', '#fff9db', '#cc9a47'],
  ['Glacial Spark', '#9ee8ff', '#e8ffff', '#588ecc'],
  ['Celestial Rose', '#f29db7', '#ffede0', '#bc5d93'],
  ['Peridot', '#b7df7d', '#f7ffd6', '#729f47'],
  ['Cosmic Violet', '#aa9fff', '#e4eaff', '#7043d3'],
  ['Aurora Gold', '#f7d88c', '#e5ffe7', '#c28d52'],
  ['Crown of Light', '#f9e5aa', '#ffffff', '#c3a1f4'],
  ['Everlasting Light', '#d6c9ff', '#fff6d4', '#9a89e4']
];

function hueHex(h, saturation, lightness) {
  const a = saturation * Math.min(lightness, 1 - lightness);
  const channel = n => {
    const k = (n + h / 30) % 12;
    const value = lightness - a * Math.max(-1, Math.min(k - 3, 9 - k, 1));
    return Math.round(value * 255).toString(16).padStart(2, '0');
  };
  return '#' + channel(0) + channel(8) + channel(4);
}

export function streakEvolution(days) {
  const count = Math.max(0, Math.floor(Number.isFinite(days) ? days : 0));
  const level = Math.floor(count / 7);
  // Continue evolving after the first year without needing a new app version.
  const h = (level * 137.508) % 360;
  const palette = palettes[level] || [
    'Radiant Light ' + (level + 1),
    hueHex(h, .85, .72), hueHex((h + 35) % 360, .88, .92),
    hueHex((h + 325) % 360, .66, .55)
  ];
  const [name, accent, core, outer] = palette;
  return { level, name, accent, core, outer, active: count > 0,
    embers: level ? Math.min(12, 6 + Math.floor(level / 3)) : 0,
    pattern: level % 4, duration: 1.8 + (level % 5) * .16,
    nextIn: 7 - count % 7 };
}

export function evolutionStyle(e) {
  return `--flame-accent:${e.accent};--flame-core:${e.core};--flame-outer:${e.outer};--flame-duration:${e.duration}s`;
}

// Retain the familiar two-tone flame silhouette from the daily goal marker.
export function flameSvg(id) {
  return `<svg viewBox="0 0 32 40" aria-hidden="true" focusable="false"><defs><linearGradient id="nl-flame-${id}" x1="0" x2=".7" y1="1" y2="0"><stop stop-color="var(--flame-outer,#f59e42)"/><stop offset="1" stop-color="var(--flame-accent,#ffa379)"/></linearGradient></defs><path class="nl-flame-shell" fill="url(#nl-flame-${id})" d="M17 1c2 12 13 14 13 25a14 14 0 0 1-28 0c0-8 5-13 9-17-1 9 3 11 3 11 4-7 4-12 3-19Z"/><path class="nl-flame-core" fill="var(--flame-core,#ffe0a0)" d="M17 18c1 7 7 10 7 15a8 8 0 0 1-16 0c0-5 4-8 9-15Z"/></svg>`;
}

export function flameEmbers(e) {
  // Stable positions prevent flickering/reflow; only transform and opacity animate.
  return Array.from({length:e.embers}, (_, i) => {
    const seed = (i * 37 + e.level * 17) % 101;
    const x = 14 + seed * .72;
    const size = 2 + (i + e.level) % 3;
    const drift = ((i * 11 + e.level * 3) % 29) - 14;
    const delay = -(i * .39 + e.level * .07);
    const duration = 2.0 + ((i + e.level) % 5) * .27;
    return `<i class="nl-ember" style="--x:${x}%;--size:${size}px;--drift:${drift}px;--delay:${delay}s;--duration:${duration}s"></i>`;
  }).join('');
}

const escapeHtml = v => String(v).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

// Shared by the actual Home page and the isolated staging preview. The supplied
// count and completed day flags come from Journey, never from the visual layer.
export function renderStreakCard({count, best, todayRead, goal, done, week}) {
  // Only numeric, non-negative values enter the markup, including imported history.
  const number = v => Math.max(0, Math.floor(Number(v)||0));
  count = number(count); best = number(best); todayRead = number(todayRead); goal = Math.max(1,number(goal));
  const evolution = streakEvolution(count);
  const progress = Math.min(100,100 * todayRead / Math.max(1,goal));
  const next = `Next evolution in ${evolution.nextIn} day${evolution.nextIn===1?'':'s'}`;
  return `<section class="nl-card nl-streak" data-evolution="${evolution.level}" data-ember-pattern="${evolution.pattern}" data-active="${evolution.active}" data-goal-complete="${Boolean(done)}" style="${evolutionStyle(evolution)}">
    <div class="nl-eyebrow">YOUR DAILY RHYTHM</div>
    <div class="nl-streak-heading">
      <span class="nl-streak-flame" aria-hidden="true">${flameSvg('streak')}<span class="nl-embers">${flameEmbers(evolution)}</span></span>
      <div class="nl-streak-copy"><h2>${count} day streak</h2><p>Personal best · ${best} days</p><small>${evolution.level ? evolution.name + ' · ' : ''}${next}</small></div>
    </div>
    <div class="nl-week">${week.map(day=>`<div><small>${escapeHtml(day.label)}</small><span class="${day.done?'done':''}" role="img" aria-label="${escapeHtml(day.date)}: ${day.done?'Goal complete':'Goal not complete'}">${day.done?'✓':'<i aria-hidden="true"></i>'}</span></div>`).join('')}</div>
    <div class="nl-line"><b>Today's goal</b><span>${todayRead} / ${goal} verses</span></div>
    <div class="nl-goal-track" role="progressbar" aria-label="Today's goal" aria-valuemin="0" aria-valuemax="${goal}" aria-valuenow="${Math.min(todayRead,goal)}" style="--progress:${progress}%"><i></i><span class="nl-fire" aria-hidden="true">${flameSvg('goal')}</span></div>
  </section>`;
}
