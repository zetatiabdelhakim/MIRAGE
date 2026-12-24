// app.js: the page. Screens, texts, the drawing, the sun and the game.
import { LINES, TEAM_KEYS, pointsAt, award, leaders, pickDrawings } from "./game.js";
import * as sound from "./sound.js";

const LANGUAGES = ["en", "fr", "ar"]; // a new language needs its JSON file and its code here
const WAITS = { verySlow: 8000, slow: 5000, normal: 3000, fast: 1500 };
const LINE_TIME = 1200, ANSWER_TIME = 8000;
const COLORS = ["ivory", "champagne", "oxblood", "emerald", "sapphire", "smoke", "plum", "petrol"];
const EMBLEMS = {
  moon: "M28 12.500A12 12 0 1 0 35.500 28A10 10 0 0 1 28 12.500zM33 15v5M30.500 17.500h5",
  flame: "M25 10c1 7 9 10 9 18a10 10 0 0 1-20 0c0-4 2-7 5-9c0 3 1 5 3 6c3-5 1-10 3-15zM24 38c-4-2-4-6 0-10c4 4 4 8 0 10",
  wave: "M9.500 29c6 0 6-15 16-15c7 0 10 6 9 10c-2-4-8-4-8 1c0 4 5 5 11 4M13 34c4-2 7 2 11 0s7 2 11 0",
  key: "M24 11a6 6 0 1 0 0 12a6 6 0 1 0 0-12zM24 15.500a1.500 1.500 0 1 0 0 3a1.500 1.500 0 1 0 0-3zM24 23v15M24 31h5v4h-5",
  palm: "M25 38c1-7 0-12-2-18M23 20c-3-5-8-5-11-1M23 20c-1-6-6-8-10-7M23 20c1-6 6-9 10-7M23 20c4-4 10-3 12 2M23 20c-5 0-8 3-8 7M23 20c5 1 8 4 8 8M17 38h14",
  star: "M32.100 10.200L32.800 16.100L38.600 17.900L33.100 20.500L33.200 26.500L29.100 22.100L23.400 24L26.300 18.800L22.700 13.900L28.600 15.100zM21 26.500Q15 29.500 11 34.500M24.500 28.500Q19.500 31.500 16.500 36.500M19.500 22Q13.500 23.500 9.500 27",
  crown: "M13.500 31L11 17.500l7.500 5.500L24 13l5.500 10l7.500-5.500L34.500 31zM14 35h20",
  eye: "M9.500 24c8-11 21-11 29 0c-8 11-21 11-29 0zM24 18.500a5.500 5.500 0 1 0 0 11a5.500 5.500 0 1 0 0-11zM24 23.500v1",
};

// One small icon for each of the six rules
const RULE_ICONS = [
  "M5 25c5-17 9-17 9-6s6 9 7-1s5-11 6-3",
  "M4 23h24M8 27h16M11 23a5 5 0 0 1 10 0M16 5v8M12.500 10l3.500 3.500l3.500-3.500",
  "M16 4a10 10 0 1 0 0 20a10 10 0 1 0 0-20zM16 9a5 5 0 1 0 0 10a5 5 0 1 0 0-10zM8 28h16",
  "M16 5a11 11 0 1 0 0 22a11 11 0 1 0 0-22zM16 10v6l4 3",
  "M4 17l4 4l7-9M19 12l8 8M27 12l-8 8",
  "M16 5a11 11 0 1 0 0 22a11 11 0 1 0 0-22zM10 14h4a2 2 0 0 1-4 0zM18 14h4a2 2 0 0 1-4 0z",
];

const $ = selector => document.querySelector(selector);
const $$ = selector => [...document.querySelectorAll(selector)];
const body = document.body;
const calm = matchMedia("(prefers-reduced-motion: reduce)");
const isolate = value => `<bdi>${String(value).replace(/[&<>"]/g, c => `&#${c.charCodeAt(0)};`)}</bdi>`;
const clamp = (value, min, max) => Math.min(Math.max(value, min), max);
const loadJson = name => fetch(`data/${name}.json`).then(response => response.json());

/* ---------- Saved choices ---------- */

const settings = {
  language: LANGUAGES.find(code => navigator.language.startsWith(code)) ?? "en",
  teamCount: 2, drawings: 11, level: 2, speed: "normal", sound: true,
  teams: [
    { name: "", emblem: "moon", color: "sapphire" },
    { name: "", emblem: "palm", color: "oxblood" },
    { name: "", emblem: "wave", color: "emerald" },
    { name: "", emblem: "star", color: "champagne" },
  ],
};
let seen = [];

// The game also works without storage: it only forgets everything at the end.
function save() {
  try { localStorage.setItem("mirage", JSON.stringify({ settings, seen })); } catch { /* storage unavailable */ }
}

function restore() {
  try {
    const saved = JSON.parse(localStorage.getItem("mirage"));
    Object.assign(settings, saved?.settings);
    seen = saved?.seen ?? [];
  } catch { /* storage unavailable */ }
}

/* ---------- Clocks ---------- */

// Runs timed steps. Everything stops during a pause, and interrupt() ends all the steps at once.
function makeClock() {
  const tasks = new Set();
  let paused = false, running = false, last;

  function tick(now) {
    const elapsed = Math.min(now - (last ?? now), 100);
    last = now;
    for (const task of [...tasks]) {
      task.time += elapsed;
      const progress = Math.min(task.time / task.duration, 1);
      task.step?.(progress);
      if (progress === 1 && tasks.delete(task)) task.done(true);
    }
    running = tasks.size > 0 && !paused;
    if (running) requestAnimationFrame(tick);
  }
  function start() {
    if (running || paused) return;
    running = true;
    last = undefined;
    requestAnimationFrame(tick);
  }
  return {
    // Resolves to true at the end, or to false when it was interrupted.
    run: (duration, step) => new Promise(done => {
      tasks.add({ time: 0, duration: Math.max(duration, 1), step, done });
      start();
    }),
    interrupt() {
      const stopped = [...tasks];
      tasks.clear();
      stopped.forEach(task => task.done(false));
    },
    clear: () => tasks.clear(),
    pause() { paused = true; },
    resume() { paused = false; start(); },
  };
}

const gameClock = makeClock(); // the drawing, the waits, the countdown
const sunClock = makeClock();  // the sun and the water keep moving during a pause
const demoClock = makeClock(); // the snail of the Rules
const heavy = p => (p < 0.5 ? 4 * p ** 3 : 1 - (2 - 2 * p) ** 3 / 2);

/* ---------- Texts ---------- */

const texts = {};
let drawings = [];

const uiText = path => path.split(".").reduce((node, key) => node[key], texts[settings.language].ui);

// A text with several forms, such as "once" and "4 times", gets the one that fits the number n.
function t(path, values = {}) {
  const found = uiText(path);
  const text = found.other ? found[new Intl.PluralRules(settings.language).select(values.n)] ?? found.other : found;
  return text.replace(/\{(\w+)\}/g, (_, key) => isolate(values[key]));
}

const teamName = i => settings.teams[i].name || t(`teamNames.${i}`);
const drawingText = (drawing, language = settings.language) => texts[language].drawings[drawing.id];

function translate() {
  const { language } = settings, focused = document.activeElement.id;
  document.documentElement.lang = language;
  document.documentElement.dir = t("dir");
  document.title = t("title");
  $$("[data-text]").forEach(element => { element.innerHTML = t(element.dataset.text); });
  $$("[data-label]").forEach(element => { element.setAttribute("aria-label", t(element.dataset.label)); });
  $("#made-by").innerHTML = t("madeBy", { name: "Abdelhakim Zetati" });
  $("#forgotten").textContent = "";
  $$("[data-choice]").forEach(renderChoice);
  renderTeamList();
  renderEditors();
  renderRules();
  if (game) { renderTeamButtons(); renderRound(); }
  if (focused) document.getElementById(focused)?.focus();
}

/* ---------- Choices, in Settings and Rules ---------- */

const CHOICES = {
  teamCount: { title: "teams", values: [2, 3, 4] },
  drawings: { title: "drawings", values: [11, 17, 23] },
  level: { title: "level", values: [1, 2, 3], name: value => t(`levels.${value}`) },
  speed: { title: "speed", values: Object.keys(WAITS), name: value => t(`speeds.${value}`),
    detail: value => t("everySeconds", { n: Math.round((LINE_TIME + WAITS[value]) / 1000) }) },
  language: { title: "languages", values: LANGUAGES, name: value => texts[value].ui.language },
};

function renderChoice(element) {
  const key = element.dataset.choice, { title, values, name = isolate, detail } = CHOICES[key];
  const screen = element.closest(".screen").id, group = `${screen}-${key}`;
  const more = value => (screen === "rules" ? `<small>${detail(value)}</small>` : "");
  element.className = "choice";
  element.setAttribute("role", "radiogroup");
  element.setAttribute("aria-labelledby", group);
  element.innerHTML = `<span id="${group}">${t(title)}</span><div>${values.map(value => `
    <label><input type="radio" id="${group}-${value}" name="${group}" value="${value}" ${settings[key] === value ? "checked" : ""}>
    <span>${name(value)}</span>${more(value)}</label>`).join("")}</div>`;
}

function choose(key, text) {
  settings[key] = CHOICES[key].values.find(value => String(value) === text);
  save();
  if (key === "language") return translate();
  $$(`[data-choice="${key}"] input`).forEach(input => { input.checked = input.value === text; });
  if (key === "teamCount") { renderTeamList(); renderEditors(); renderRules(); }
}

/* ---------- Teams ---------- */

const emblem = id => `<svg class="emblem" viewBox="0 0 48 48" aria-hidden="true"><circle cx="24" cy="24" r="22.500"/><path d="${EMBLEMS[id]}"/></svg>`;
const activeTeams = () => settings.teams.slice(0, settings.teamCount);
let editedTeam = 0;

function renderTeamList() {
  $("#team-list").innerHTML = activeTeams().map((team, i) =>
    `<span class="team-badge" data-color="${team.color}">${emblem(team.emblem)}<span>${isolate(teamName(i))}</span></span>`).join("");
}

function renderEditors() {
  editedTeam = Math.min(editedTeam, settings.teamCount - 1);
  $("#team-tabs").innerHTML = activeTeams().map((team, i) =>
    `<button id="tab-${i}" data-tab="${i}" data-color="${team.color}" aria-pressed="${i === editedTeam}" aria-label="${teamName(i).replaceAll('"', "&quot;")}">${emblem(team.emblem)}</button>`).join("");
  $("#team-editors").innerHTML = activeTeams().map(teamEditor).join("");
}

function teamEditor(team, i) {
  const option = (kind, id, content) => {
    const taken = activeTeams().some((other, j) => j !== i && other[kind] === id);
    return `<label class="${kind}-option" ${kind === "color" ? `data-color="${id}"` : ""}>
      <input type="radio" id="${kind}-${i}-${id}" name="${kind}-${i}" data-team="${i}" data-kind="${kind}" value="${id}"
        aria-label="${t(`${kind}s.${id}`)}" ${team[kind] === id ? "checked" : ""} ${taken ? "disabled" : ""}>${content}</label>`;
  };
  return `<form class="editor ${i === editedTeam ? "edited" : ""}" data-color="${team.color}" autocomplete="off">
    <span class="seal">${emblem(team.emblem)}</span>
    <input type="text" id="name-${i}" data-team="${i}" maxlength="14" dir="auto" spellcheck="false"
      value="${team.name.replace(/[&"]/g, c => `&#${c.charCodeAt(0)};`)}" placeholder="${t(`teamNames.${i}`)}" aria-label="${t("teamName")}">
    <div class="options" role="radiogroup" aria-label="${t("emblem")}">${Object.keys(EMBLEMS).map(id => option("emblem", id, emblem(id))).join("")}</div>
    <div class="options" role="radiogroup" aria-label="${t("color")}">${COLORS.map(id => option("color", id, "<i></i>")).join("")}</div>
  </form>`;
}

// An emblem or a color held by a team that isn't playing is simply exchanged.
function dressTeam(i, kind, id) {
  const other = settings.teams.find(team => team[kind] === id);
  if (other) other[kind] = settings.teams[i][kind];
  settings.teams[i][kind] = id;
  save();
  renderTeamList();
  renderEditors();
  renderRules();
  $(`#${kind}-${i}-${id}`).focus();
}

function renameTeam(i, name) {
  settings.teams[i].name = name.trim();
  save();
  renderTeamList();
  renderRules();
}

/* ---------- Rules ---------- */

function renderRules() {
  $("#rule-list").innerHTML = uiText("ruleList").map((rule, i) =>
    `<li><svg viewBox="0 0 32 32" aria-hidden="true"><path d="${RULE_ICONS[i]}"/></svg><span>${rule}</span></li>`).join("");
  const teamKeys = activeTeams().map((team, i) =>
    `<li data-color="${team.color}">${emblem(team.emblem)}<span>${isolate(teamName(i))}</span><kbd>${TEAM_KEYS[settings.teamCount][i].slice(3)}</kbd></li>`);
  const otherKeys = [["next", t("keyNames.enter")], ["wrong", "←"], ["right", "→"], ["pause", t("keyNames.escape")]].map(([text, key]) =>
    `<li><span>${t(text)}</span><kbd>${key}</kbd></li>`);
  $("#key-list").innerHTML = [...teamKeys, ...otherKeys].join("");
}

// The snail draws itself again and again, while the sun sinks and the points go down.
async function playDemo() {
  setEyes("smug");
  for (;;) {
    const demo = createArt(demoClock, $("#demo"), drawings.find(({ id }) => id === "snail"));
    for (let line = 1; line <= LINES; line++) {
      $("#demo-points b").textContent = pointsAt(line);
      sinkSun(pointsAt(line), $("#demo"));
      await trace(demo, demo.lines[line - 1], "ink", 1000);
      await demoClock.run(500);
    }
    await demoClock.run(2200);
  }
}

/* ---------- The sun ---------- */

const SUN_HEIGHT = [0, 158, 129, 100, 85, 71, 56]; // the center of the sun for each number of points
const HORIZON = 118, HIDDEN = 184;
const EYES = {
  smug: "M-7 0h14a7 7 0 0 1-14 0z",
  open: "M0-6a5 6 0 1 0 0 12a5 6 0 1 0 0-12z",
  wide: "M0-8a5.500 8 0 1 0 0 16a5.500 8 0 1 0 0-16z",
  shut: "M-7 0q7 5 14 0",
  yawn: "M-7 1q7-5 14 0",
};
const sun = { y: HIDDEN, size: 1, gazeX: 0, gazeY: 0, eyes: ["shut", "shut"], ripples: 3 };
let sunMove = 0, sunGoal = {};

function drawSun() {
  // The eyes stay above the horizon as long as they can, then set with the sun.
  const eyeY = Math.max(Math.min(sun.y - 10 + sun.gazeY, HORIZON - 10), sun.y - 49);
  const room = Math.sqrt(3600 - (sun.y - eyeY) ** 2) - 31; // they never leave the sun either
  $("#sun circle").setAttribute("cy", sun.y);
  $("#sun-body").setAttribute("transform", `translate(120 ${HORIZON}) scale(${sun.size}) translate(-120 ${-HORIZON})`);
  $$("#sun .eye").forEach((eye, i) => {
    const mood = sun.eyes[i];
    eye.setAttribute("d", EYES[mood]);
    eye.classList.toggle("closed", mood === "shut" || mood === "yawn");
    eye.setAttribute("transform", `translate(${120 + (i ? 17 : -17) + clamp(sun.gazeX, -room, room)} ${eyeY})`);
  });
  body.style.setProperty("--sun-top", (HORIZON - sun.y + 60) * sun.size / 240);
  drawRipples();
}

// The reflection is as wide as the part of the sun that touches the horizon.
function drawRipples() {
  const chord = Math.sqrt(Math.max(3600 - (HORIZON - sun.y) ** 2, 0)) * sun.size;
  const width = sun.y > 170 ? 0 : Math.max(50, chord * 1.9);
  $$("#sun .ripple").forEach((line, i) => {
    const half = width * [1, 0.8, 0.53][i] / 2;
    line.setAttribute("d", `M${120 - half} ${[131, 145, 158][i]}h${2 * half}`);
    line.style.opacity = width && i < sun.ripples ? 1 : 0;
  });
}

// Moves the sun with weight. Resolves to false if a newer movement replaced this one.
async function moveSun(target, duration) {
  const move = ++sunMove, start = { ...sun };
  sunGoal = { ...sunGoal, ...target };
  await sunClock.run(calm.matches ? 1 : duration, progress => {
    if (move !== sunMove) return;
    for (const key of Object.keys(target)) sun[key] = start[key] + (target[key] - start[key]) * heavy(progress);
    drawSun();
  });
  return move === sunMove;
}

function setEyes(left, right = left) {
  sun.eyes = [left, right];
  drawSun();
}

function gazeAt(element) {
  const from = $("#sun").getBoundingClientRect(), to = element.getBoundingClientRect();
  const x = to.x + to.width / 2 - from.x - from.width / 2, y = to.y + to.height / 2 - from.y - from.height / 2;
  const distance = Math.hypot(x, y) || 1;
  return { gazeX: 10 * x / distance, gazeY: 6 * y / distance };
}

const sinkSun = (points, target = $("#drawing")) => moveSun({ y: SUN_HEIGHT[points], size: 1, ...gazeAt(target) }, 900);

// It looks, thinks for a moment, half closes its eyes and gives its wrong answer.
// For the last drawing it is nervous, and thinks longer.
async function sunGuesses(index) {
  say(null);
  setEyes(isLastDrawing() ? "wide" : "open");
  if (!await gameClock.run(isLastDrawing() ? 1100 : 600)) return;
  setEyes("smug");
  if (!await gameClock.run(250)) return;
  const { drawing } = game;
  game.sunAnswers++;
  say(() => drawingText(drawing).guesses[index]);
}

async function sunReacts(result) {
  await gameClock.run(450); // a small pause is funnier than a big movement
  if (result === "right") {
    setEyes("shut");
    sound.sigh();
    moveSun({ y: HIDDEN, size: 1, gazeX: 0, gazeY: 0 }, 1500);
  } else if (result === "wrong") {
    setEyes("smug");
    moveSun({ y: 53, size: 1.16, gazeX: 0, gazeY: 0 }, 1100);
  } else {
    setEyes("yawn");
    sound.sigh();
    if (!await moveSun({ y: sun.y - 8, size: 1.04, gazeX: 0, gazeY: 0 }, 900)) return;
    setEyes("shut");
    moveSun({ y: HIDDEN, size: 1 }, 2600);
  }
  if (Math.random() < 0.6) sayLine(result);
}

function sayLine(result) {
  const pick = Math.random();
  say(() => {
    const { lines } = texts[settings.language], list = [...lines[result], ...lines.any];
    return list[Math.floor(pick * list.length)];
  });
}

async function wink() {
  setEyes("open", "shut");
  await sunClock.run(1800);
  if (body.dataset.screen === "home") setEyes("shut");
}

/* ---------- The drawing ---------- */

const SVG = "http://www.w3.org/2000/svg";
let art; // the drawing of the game: { clock, group, lines, tip }

// Every part of a line is its own path: "lines" holds one list of strokes for each of the 6 lines.
function createArt(clock, svg, drawing) {
  const group = document.createElementNS(SVG, "g"), tip = document.createElementNS(SVG, "circle");
  group.setAttribute("class", "art");
  group.dataset.move = drawing.move;
  tip.setAttribute("class", "tip");
  const lines = drawing.lines.map(line => line.split(/(?=M)/).map(part => {
    const [ink, copper] = ["ink", "copper"].map(kind => {
      const path = document.createElementNS(SVG, "path");
      path.setAttribute("d", part);
      path.setAttribute("class", kind);
      return path;
    });
    group.append(ink, copper);
    return { ink: [ink], copper: [copper], shown: { ink: 0, copper: 0 }, ...handSpeed(ink) };
  }));
  svg.replaceChildren(group, tip);
  frame(svg, group);
  hideStrokes(lines);
  return { clock, group, lines, tip };
}

const hideStrokes = lines => lines.flat().forEach(stroke => { showStroke(stroke, "ink", 0); showStroke(stroke, "copper", 0); });

// The drawing of the game is also in the water.
function prepareDrawing(drawing) {
  art = createArt(gameClock, $("#drawing"), drawing);
  const reflected = art.group.cloneNode(true), copies = [...reflected.children];
  art.lines.flat().forEach((stroke, i) => {
    stroke.ink.push(copies[2 * i]);
    stroke.copper.push(copies[2 * i + 1]);
  });
  $("#reflection > g").replaceChildren(reflected);
  frame($("#reflection"), art.group);
}

// Frames the finished drawing closely, so it is as large as possible and stands on the horizon.
function frame(svg, group) {
  const box = group.getBBox(), scale = Math.max(box.width / 300, box.height / 260), width = 2.8 * scale;
  svg.setAttribute("viewBox", `${box.x - 4} ${box.y - 4} ${box.width + 8} ${box.height + 4 + width / 2}`);
  svg.style.setProperty("--line", width);
}

// A hand is slower in the curves: each small step costs its length, plus how much it turns.
function handSpeed(path) {
  const length = path.getTotalLength(), count = Math.max(Math.ceil(length / 2.5), 2);
  const points = Array.from({ length: count + 1 }, (_, i) => path.getPointAtLength(length * i / count));
  const angle = i => Math.atan2(points[i + 1].y - points[i].y, points[i + 1].x - points[i].x);
  const times = [0];
  for (let i = 1; i <= count; i++) {
    const turn = i < count ? Math.abs(Math.sin((angle(i) - angle(i - 1)) / 2)) * 2 : 0;
    times.push(times[i - 1] + length / count + turn * 16);
  }
  const cost = times.at(-1);
  const lengthAt = progress => {
    const i = times.findIndex(time => time >= progress * cost);
    if (i <= 0) return i ? length : 0;
    return length * (i - 1 + (progress * cost - times[i - 1]) / (times[i] - times[i - 1])) / count;
  };
  return { length, cost, lengthAt };
}

// A line never goes back: one that was stopped continues from where it was.
function showStroke(stroke, kind, length) {
  const visible = stroke.shown[kind] = Math.max(length, stroke.shown[kind]);
  for (const path of stroke[kind]) {
    path.style.visibility = visible > 0 ? "visible" : "hidden";
    path.style.strokeDasharray = `${visible} ${stroke.length + 10}`;
  }
}

// Draws several strokes one after the other, with a point of light at the tip.
async function trace({ clock, tip }, list, kind, duration) {
  const total = list.reduce((sum, stroke) => sum + stroke.cost, 0);
  const finished = await clock.run(duration, progress => {
    let time = total * (1 - Math.cos(Math.PI * progress)) / 2;
    for (const stroke of list) {
      const part = clamp(time / stroke.cost, 0, 1);
      if (part > 0) {
        showStroke(stroke, kind, part === 1 ? stroke.length + 5 : stroke.lengthAt(part));
        const { x, y } = stroke[kind][0].getPointAtLength(stroke.lengthAt(part));
        tip.setAttribute("cx", x);
        tip.setAttribute("cy", y);
        tip.style.opacity = 1;
      }
      time -= stroke.cost;
    }
  });
  tip.style.opacity = 0;
  return finished;
}

const isUnfinished = line => line.some(stroke => stroke.shown.ink < stroke.length);

// The reflection trembles for a moment.
function tremble() {
  if (calm.matches) return;
  const water = $("#trembling feDisplacementMap");
  sunClock.run(800, progress => water.setAttribute("scale", 3 + 14 * Math.sin(progress * 12) ** 2 * (1 - progress)));
}

/* ---------- The game ---------- */

let game = null;

function startGame() {
  sound.unlock();
  const picked = pickDrawings(drawings, { count: settings.drawings, maxLevel: settings.level, seen });
  const scores = Array(settings.teamCount).fill(0);
  game = {
    drawings: picked, index: 0, total: picked.length, scores, burned: null, speech: null,
    players: [...scores.keys()], // the teams that can press
    rounds: [], sunAnswers: 0,   // what happened, for the result
  };
  renderTeamButtons();
  show("game");
  keepAwake();
  playDrawing();
}

const isLastDrawing = () => game.index >= game.total - 1;
const isTieBreak = () => game.index >= game.total;

async function playDrawing() {
  Object.assign(game, { drawing: game.drawings[game.index], lines: 0, team: null, isOpen: false, isRight: false });
  body.toggleAttribute("data-last", isLastDrawing());
  setPhase("play");
  say(isTieBreak() ? () => t("tie") : null, "prompt");
  prepareDrawing(game.drawing);
  setEyes("open");
  sinkSun(LINES);
  await gameClock.run(isTieBreak() ? 2600 : 1300);
  await drawLines();
  if (game.team !== null) await gameClock.run(ANSWER_TIME, showCountdown);
  await revealAnswer();
}

// Ends when a team presses, or 8 seconds after the last line.
async function drawLines() {
  for (let line = 1; line <= LINES; line++) {
    game.lines = line;
    renderRound();
    sinkSun(pointsAt(line));
    const liftBrush = sound.brush(LINE_TIME / 1000);
    if (!await trace(art, art.lines[line - 1], "ink", LINE_TIME)) return liftBrush();
    tremble();
    game.isOpen = true;
    if (line === 1 || line === 3) sunGuesses((line - 1) / 2);
    const isLast = line === LINES;
    if (isLast) setPhase("last-chance");
    if (!await gameClock.run(isLast ? ANSWER_TIME : WAITS[settings.speed], isLast ? showCountdown : null)) return;
  }
}

function press(team) {
  if (!game?.isOpen || isPaused() || !game.players.includes(team)) return;
  game.isOpen = false;
  game.team = team;
  document.activeElement.blur(); // so that Enter now means "continue"
  setPhase("pressed");
  gameClock.interrupt();
  sound.teamNote(team);
  tremble();
  setEyes("wide");
  moveSun(gazeAt($$(".team")[team]), 250);
  say(() => t("yourAnswer", { team: teamName(team) }), "prompt");
}

// One second of silence, the end of the drawing, the copper light, then its small movement.
async function revealAnswer() {
  const { drawing } = game;
  game.isOpen = false;
  setPhase("reveal");
  showCountdown(1);
  say(null);
  setEyes("open");
  moveSun(gazeAt($("#drawing")), 400);
  await gameClock.run(1000);
  for (const line of art.lines.filter(isUnfinished)) {
    sound.brush(0.6);
    await trace(art, line, "ink", 600);
  }
  await trace(art, art.lines.flat(), "copper", 1600);
  $$("#game .art").forEach(group => group.classList.add("alive"));
  await gameClock.run(1000);
  remember(drawing.id);
  game.burned = null;
  setPhase(game.team === null ? "judged" : "answer");
  if (game.team === null) sunReacts("nobody");
}

// A drawing that was already seen comes back only when all the others of its level have been seen too.
// Then everything starts again, except what this game has just shown.
function remember(id) {
  if (seen.includes(id)) {
    const isHarder = other => drawings.find(drawing => drawing.id === other)?.level > settings.level;
    seen = [...seen.filter(isHarder), ...game.rounds.map(round => round.drawing.id)];
  }
  seen = [...new Set([...seen, id])];
  save();
}

function judge(isRight) {
  if (body.dataset.phase !== "answer" || isPaused()) return;
  game.isRight = isRight;
  const before = game.scores;
  game.scores = award(before, game.team, pointsAt(game.lines), isRight);
  if (!isRight) game.burned = game.team;
  setPhase("judged");
  game.scores.forEach((score, i) => { if (score !== before[i]) turnScore(i); });
  sunReacts(isRight ? "right" : "wrong");
}

function nextDrawing() {
  gameClock.clear();
  const { drawing, lines, team, isRight } = game;
  game.rounds.push({ drawing, lines, team, isRight });
  game.index++;
  const first = leaders(game.scores);
  if (isTieBreak() && first.length > 1) {
    game.players = first;
    game.drawings.push(tieBreakDrawing());
  }
  if (game.index < game.drawings.length) playDrawing();
  else showResult(first[0]);
}

// A new drawing if possible, from another category if possible.
function tieBreakDrawing() {
  const unused = drawings.filter(drawing => !game.drawings.includes(drawing));
  const unseen = unused.filter(({ id }) => !seen.includes(id));
  const others = unseen.filter(({ category }) => category !== game.drawing.category);
  const choices = [others, unseen, unused, drawings].map(list => pickDrawings(list, { count: 1, maxLevel: settings.level }));
  return choices.find(list => list.length)[0];
}

// Enter, or the button that does the same thing.
function continueGame() {
  const { phase } = body.dataset;
  if (isPaused()) return;
  if (phase === "pressed" || phase === "last-chance") gameClock.interrupt();
  if (phase === "judged") nextDrawing();
}

function endGame() {
  gameClock.clear();
  gameClock.resume();
  game = null;
  delete body.dataset.paused;
  delete body.dataset.last;
  wakeLock?.release();
  wakeLock = null;
}

function goHome() {
  endGame();
  show("home");
}

/* ---------- The result ---------- */

function showResult(winner) {
  const { scores, rounds } = game;
  const medal = i => `<span class="medal" data-color="${settings.teams[i].color}">${emblem(settings.teams[i].emblem)}</span>`;
  $("#winner").innerHTML = t("wins", { team: teamName(winner) });
  $("#medal").innerHTML = medal(winner);
  $("#scores").innerHTML = scores.map((score, i) =>
    `<li>${medal(i)}<b>${score}</b><span class="name">${isolate(teamName(i))}</span></li>`).join("");
  $("#match-fact").innerHTML = matchFact();
  $("#gallery").replaceChildren(...rounds.map(({ drawing }) => thumbnail(drawing)));
  $("#gallery").style.setProperty("--columns", Math.max(6, Math.ceil(rounds.length / 3)));
  endGame();
  show("result");
  // Not at once: a second press on Enter must not start a new game.
  sunClock.run(1200).then(() => $("#result [data-action=play]").focus());
}

function thumbnail(drawing) {
  const item = document.createElement("li");
  item.innerHTML = `<svg role="img" aria-label="${drawingText(drawing).answer}"><path d="${drawing.lines.join("")}"/></svg>`;
  requestAnimationFrame(() => frame(item.firstChild, item.querySelector("path")));
  return item;
}

// One funny thing that really happened, chosen at random.
function matchFact() {
  const { rounds, sunAnswers, scores } = game, facts = [["sun", { n: sunAnswers }]];
  const mistakes = scores.map((_, i) => rounds.filter(({ team, isRight }) => team === i && !isRight).length);
  const [mostWrong] = leaders(mistakes);
  if (mistakes[mostWrong]) facts.push(["believed", { team: teamName(mostWrong), n: mistakes[mostWrong] }]);
  const quick = rounds.filter(({ isRight }) => isRight).sort((a, b) => a.lines - b.lines)[0];
  if (quick?.lines <= 3) facts.push(["quick", { team: teamName(quick.team), n: quick.lines, answer: drawingText(quick.drawing).answer }]);
  const mystery = rounds.find(({ isRight }) => !isRight);
  if (mystery) facts.push(["nobody", { answer: drawingText(mystery.drawing).answer }]);
  const [name, values] = facts[Math.floor(Math.random() * facts.length)];
  return t(`facts.${name}`, values);
}

/* ---------- The game on the page ---------- */

function setPhase(phase) {
  body.dataset.phase = phase;
  renderRound();
}

function renderRound() {
  const { drawing, lines, team, burned, scores, players } = game;
  $("#progress").innerHTML = isTieBreak() ? t("extraDrawing") : `<bdi dir="ltr">${game.index + 1} / ${game.total}</bdi>`;
  $("#points b").textContent = pointsAt(Math.max(lines, 1));
  $$(".team").forEach((button, i) => {
    button.classList.toggle("pressed", i === team);
    button.classList.toggle("burned", i === burned);
    button.classList.toggle("out", !players.includes(i));
    button.querySelector(".score").textContent = scores[i];
  });
  renderSpeech();
  const { answer, fact } = drawingText(drawing);
  $("#answer-word").textContent = answer;
  $("#answer-others").innerHTML = LANGUAGES.filter(code => code !== settings.language)
    .map(code => `<bdi lang="${code}">${drawingText(drawing, code).answer}</bdi>`).join(" · ");
  $("#answer-fact").textContent = fact;
}

function renderTeamButtons() {
  body.dataset.teams = settings.teamCount;
  $("#team-buttons").innerHTML = activeTeams().map((team, i) => `
    <button class="team" data-team="${i}" data-color="${team.color}">
      ${emblem(team.emblem)}<span class="score"></span><span class="name">${isolate(teamName(i))}</span>
    </button>`).join("");
}

// The number turns like a part of a watch.
function turnScore(i) {
  $$(".team .score")[i].animate(
    [{ transform: "rotateX(-90deg)", opacity: 0 }, { transform: "rotateX(20deg)", opacity: 1, offset: 0.7 }, { transform: "none" }],
    { duration: calm.matches ? 0 : 700, easing: "ease-out" });
}

function say(speech, kind = "sun") {
  game.speech = speech;
  $("#speech").dataset.kind = kind;
  renderSpeech();
}

function renderSpeech() {
  const text = game.speech?.() ?? "";
  if ($("#speech").innerHTML !== text) $("#speech").innerHTML = text;
}

const showCountdown = progress => { $("#countdown").style.transform = `scaleX(${1 - progress})`; };

/* ---------- Pause ---------- */

const isPaused = () => "paused" in body.dataset;
let sunBeforePause;

function pause() {
  if (body.dataset.screen !== "game" || isPaused()) return;
  body.dataset.paused = "";
  gameClock.pause();
  sound.pauseSound();
  sunBeforePause = { eyes: sun.eyes, goal: sunGoal };
  setEyes("shut");
  $("[data-action=resume]").focus();
}

function resume() {
  delete body.dataset.paused;
  setEyes(...sunBeforePause.eyes);
  sound.resumeSound();
  gameClock.resume();
}

let wakeLock = null;
async function keepAwake() {
  try { wakeLock = await navigator.wakeLock.request("screen"); } catch { /* not available here */ }
}

/* ---------- Screens ---------- */

function show(screen) {
  body.dataset.screen = screen;
  $("#sun").disabled = screen !== "home";
  demoClock.clear();
  if (screen === "game") return;
  if (screen === "rules") return playDemo();
  if (screen === "result") return admireWinner();
  setEyes("shut");
  moveSun({ y: HORIZON, size: 1, gazeX: 0, gazeY: 0 }, 900);
}

// Only its eyes look over the horizon, at the winner who took its place.
async function admireWinner() {
  setEyes("open");
  await moveSun({ y: HIDDEN, size: 1 }, 500);
  await sunClock.run(700);
  if (body.dataset.screen === "result") moveSun({ y: SUN_HEIGHT[1], size: 1, ...gazeAt($("#medal")) }, 1200);
}

function goBack() {
  if (!game) return show("home");
  show("game");
  setEyes("shut");
  moveSun(sunBeforePause.goal, 600);
}

// The sun rises, then the three lines of its reflection appear, in less than 1.5 seconds.
async function openingShow() {
  const skip = () => sunClock.interrupt();
  addEventListener("pointerdown", skip, { once: true });
  addEventListener("keydown", skip, { once: true });
  sun.ripples = 0;
  if (!calm.matches && await sunClock.run(950, p => { sun.y = HIDDEN + (HORIZON - HIDDEN) * heavy(p); drawSun(); }))
    await sunClock.run(390, p => { sun.ripples = Math.floor(p * 3); drawSun(); });
  removeEventListener("pointerdown", skip);
  removeEventListener("keydown", skip);
  Object.assign(sun, { y: HORIZON, ripples: 3 });
  drawSun();
  show("home");
}

/* ---------- Touch, mouse and keyboard ---------- */

const ACTIONS = {
  play: startGame,
  teams: () => show("teams"),
  settings: () => show("settings"),
  rules: () => show("rules"),
  back: goBack,
  home: goHome,
  pause, resume,
  continue: continueGame,
  right: () => judge(true),
  wrong: () => judge(false),
  fullscreen: () => (document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen()),
  forget() { seen = []; save(); $("#forgotten").innerHTML = t("forgotten"); },
};

function onKey(event) {
  if (event.repeat || event.ctrlKey || event.altKey || event.metaKey || event.target.matches("input[type=text]")) return;
  const { screen } = body.dataset, { code } = event;
  if (code === "Escape") return onEscape(screen);
  if (screen !== "game" || isPaused()) return;
  const team = TEAM_KEYS[settings.teamCount].indexOf(code);
  if (team >= 0) press(team);
  if (code === "ArrowRight") judge(true);
  if (code === "ArrowLeft") judge(false);
  // A focused button already answers to Enter, except a team button after its press.
  const button = event.target.closest("button");
  const isBusy = button && (!button.matches(".team") || game.isOpen);
  if ((code === "Enter" || code === "NumpadEnter") && !isBusy) {
    event.preventDefault();
    continueGame();
  }
}

function onEscape(screen) {
  if (["teams", "settings", "rules"].includes(screen)) goBack();
  else if (screen === "result") goHome();
  else if (isPaused()) resume();
  else pause();
}

function listen() {
  addEventListener("keydown", onKey);
  addEventListener("click", event => {
    const button = event.target.closest("button");
    if (!button) return;
    if (button.id === "sun") return wink();
    if (button.dataset.tab) { editedTeam = Number(button.dataset.tab); renderEditors(); $(`#tab-${editedTeam}`).focus(); }
    if (button.matches(".team")) press(Number(button.dataset.team));
    ACTIONS[button.dataset.action]?.();
  });
  // A team must not wait for the finger to leave the screen.
  addEventListener("pointerdown", event => {
    const button = event.target.closest(".team");
    if (button) press(Number(button.dataset.team));
  });
  addEventListener("input", ({ target }) => {
    if (target.type === "text") renameTeam(Number(target.dataset.team), target.value);
  });
  addEventListener("change", ({ target }) => {
    const choice = target.closest("[data-choice]");
    if (choice) choose(choice.dataset.choice, target.value);
    if (target.dataset.kind) dressTeam(Number(target.dataset.team), target.dataset.kind, target.value);
    if (target.id === "sound") { settings.sound = target.checked; sound.setSound(target.checked); save(); }
  });
  addEventListener("submit", event => event.preventDefault());
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) pause();
    else if (game) keepAwake(); // the browser drops the lock when the page is hidden
  });
}

async function start() {
  restore();
  const [list, ...languages] = await Promise.all(["drawings", ...LANGUAGES].map(loadJson));
  drawings = list;
  LANGUAGES.forEach((code, i) => { texts[code] = languages[i]; });
  $("#sound").checked = settings.sound;
  sound.setSound(settings.sound);
  $$(".fullscreen").forEach(button => { button.hidden = !document.fullscreenEnabled; });
  translate();
  listen();
  openingShow();
  navigator.serviceWorker?.register("sw.js"); // so the game can be installed and played offline
}

start();
