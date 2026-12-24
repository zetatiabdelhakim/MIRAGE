// game.js: pure game logic, no page code.
export const LINES = 6;
export const TEAM_KEYS = { 2: ["KeyS", "KeyL"], 3: ["KeyS", "KeyG", "KeyL"], 4: ["KeyS", "KeyF", "KeyJ", "KeyL"] };

// 6 points while only the first line is there, 1 point once the drawing is complete.
export const pointsAt = linesShown => LINES + 1 - linesShown;

// Right: the team that pressed gets the points. Wrong: every other team gets them.
export const award = (scores, team, points, isRight) =>
  scores.map((score, i) => ((i === team) === isRight ? score + points : score));

export const leaders = scores =>
  scores.flatMap((score, i) => (score === Math.max(...scores) ? [i] : []));

function shuffle(list, rng) {
  const copy = [...list];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

// Picks drawings nobody has seen yet, and starts again only when they run out.
// Two drawings in a row never share a category while there is another choice.
export function pickDrawings(all, { count, maxLevel, seen = [], rng = Math.random }) {
  const allowed = all.filter(d => d.level <= maxLevel);
  const isNew = d => !seen.includes(d.id);
  const pool = [...shuffle(allowed.filter(isNew), rng), ...shuffle(allowed.filter(d => !isNew(d)), rng)]
    .slice(0, count);
  const picked = [];
  while (pool.length) {
    const next = pool.findIndex(d => d.category !== picked.at(-1)?.category);
    picked.push(...pool.splice(Math.max(next, 0), 1));
  }
  return picked;
}
