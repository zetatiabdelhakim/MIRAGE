# Build MIRAGE: a luxury guessing game for phone and computer

Build MIRAGE, a guessing game for friends and family evenings. A drawing appears one line at a time, but it starts with the most misleading lines, and a very confident sun keeps giving the wrong answer. Teams race to say what it really is.

The name is the same in English and French and explains the game: a mirage is something you think you see. In Arabic it is «سراب».
Tagline: **"You'll see things that aren't there."** / **« Tu vas voir des choses qui n'existent pas. »** / **«سترى أشياء لا وجود لها.»**

The first version must contain **all 200 drawings**, in **English, French and Arabic**, and must be excellent on a phone **and** on a computer. The rules are finished, so don't change them. The look must be simple, luxurious and **alive**.

## How to work

This folder is empty. Create everything from zero, using only this document.

1. Use the `frontend-design` skill for all visual work.
2. Look for an installed skill about luxury or premium game design. If there is none, create a short one at `.claude/skills/luxury-game-design/SKILL.md` from "Name and logo", "The sun" and "Look and feel", then follow it. Also create `.claude/skills/mirage-drawings/SKILL.md` from "How to draw a mirage" and "How to write the texts".
3. **Checkpoint 1:** build Home, Teams and one complete playable drawing, with the real look, animation and sound, on phone and computer. Show me and wait for my OK.
4. **Checkpoint 2:** the full game with the 20 finished samples below, in English, French and Arabic. Show me again and wait for my OK.
5. Then make the other 180 drawings and their texts, in groups of 20. After each group, open `check.html`, look at a real screenshot of every drawing, and redo the weak ones before going on. Don't stop until all 200 are finished.
6. Make small decisions yourself. Ask me only if something would change the rules or the screens.

## Technical limits

- Only HTML, CSS and vanilla JavaScript (ES modules). No framework, library, build step or backend.
- Lean code that a human can easily read: small functions, clear names, no features I didn't ask for.
- Files: `index.html`, `style.css`, `game.js`, `app.js`, `sound.js`, `check.html`, `data/drawings.json`, `data/en.json`, `data/fr.json`, `data/ar.json`, plus the manifest, icons and service worker.
- Installable on a phone and a computer, and playable offline, including all the data files.
- Save the settings, team names and already seen drawings in `localStorage`. The game must still work if storage is unavailable.

## The rules

- 2, 3 or 4 teams. A game has **11, 17 or 23 drawings**, chosen in Settings. Default: 2 teams, 11 drawings.
- Every drawing has exactly 6 lines. It is worth **6 points** when the first line appears, and 1 point less with each new line, down to 1.
- A line takes 1.2 s to draw itself, then the game waits before the next one. The wait depends on the speed in Settings: **very slow 8 s, slow 5 s, normal 3 s, fast 1.5 s**. Default: normal.
- The sun gives its answer after line 1 and another one after line 3. It is always wrong.
- Any team can press its button as soon as the first line is finished. The first press wins, the drawing stops and the points are locked. A line that has started counts as shown.
- That team has 8 seconds to say its answer out loud. Then the drawing finishes and the answer appears.
- Everybody judges together: **Right** or **Wrong**.
  - Right: that team gets the points.
  - Wrong: every other team gets the points.
- If nobody presses within 8 seconds after line 6, the answer appears and nobody scores.
- If teams are tied for first place at the end, they play one more drawing, and again if needed.

Use this tested code as `game.js`. Don't rewrite its logic:

```js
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
```

The drawings are chosen at random by `pickDrawings`, with these guarantees: never the same drawing twice in a game, no drawing comes back in later games until all the others of that level have been seen, and two drawings in a row are from different categories whenever possible. Save the id of each drawing as seen only when its answer has been shown.

Level setting: Easy = `maxLevel` 1, Classic = 2, Expert = 3. Default: Classic.

## Phone and computer

Both are equally important. Design each one on purpose; don't just stretch the phone version.

**Phone, upright:** the drawing is on top and as large as possible. The team buttons are at the bottom, side by side for 2 or 3 teams, 2 × 2 for 4 teams, each at least 88 px high.

**Phone, sideways:** the drawing is in the middle, and the team buttons are tall areas on the left and right.

**Computer and TV:** the drawing takes about 70% of the height. Scores and team buttons are below it. All important text must be readable from 3 meters away. Add a full-screen button.

**Keyboard on a computer.** Everyone sits around the keyboard, so each team has a key far from the others. The key letter is shown on the team's button. Use `event.code`, so it works on both AZERTY and QWERTY:

| Teams | Keys |
|---|---|
| 2 | S, L |
| 3 | S, G, L |
| 4 | S, F, J, L |

- Enter = continue (or show the answer now), → = right, ← = wrong (the Wrong button is always on the left and the Right button on the right, in all languages), Escape = pause.
- Ignore repeated key events when a key is held down. Ignore team keys while someone types in a text field.
- Mouse, touch and keyboard all work at the same time. Every control has a clear focus style.
- On touch screens, fast taps must never zoom, scroll or select anything during a game: use `touch-action: manipulation` and `user-select: none` on the game screen.
- Pause automatically when the page is hidden, and keep the screen awake with the Wake Lock API where it exists.

Check these sizes with real screenshots: 320 × 568, 375 × 667, 430 × 932, 667 × 375, 768 × 1024, 1366 × 768 and 1920 × 1080. The game screen never scrolls on any of them.

## Languages

- `data/drawings.json` is shared. It contains no words to translate.
- `data/en.json`, `data/fr.json` and `data/ar.json` have the same structure: `{ "ui": {…}, "categories": {…}, "drawings": { "cat": { "answer", "guesses": [2], "fact" } } }`.
- **Every** visible word comes from these files, including buttons, rules, errors and the page title. No text is written in the code.
- The language is changed in Settings. It changes immediately, without reloading and without losing the game.
- First visit: use the browser's language if it is French or Arabic, otherwise English. Update the `lang` attribute of the page.
- The answer screen also shows the word in the two other languages, for example "a snail · un escargot · حلزون".
- Adding a language later must only need one new JSON file and one line in a list.
- In French, use correct accents and œ, and a non-breaking space before ? ! : ;.

## Arabic and right-to-left

Arabic is a first-class language, not a translation added at the end. Design and test it from the first checkpoint.

- Only Arabic changes the reading direction. When the language is Arabic, the page gets `lang="ar" dir="rtl"`. When it is English or French, `dir="ltr"`. Switching works both ways, immediately, with no leftovers.
- Use CSS logical properties everywhere (`margin-inline-start`, `inset-inline-end`, `text-align: start`), so the layout turns by itself. No separate style sheet for Arabic.
- **What turns:** text, menus, forms, back and next arrows, lists, and the direction of movement between screens.
- **What never turns:** the logo, the drawings and numbers, clocks, the ∞ sign, play and pause icons, and anything that matches a physical key. On a computer, the team with the S key is always on the left and the team with the L key always on the right, in all languages, because the keyboard doesn't turn.
- Put `<bdi>` around every name, number or word placed inside a sentence, so mixed Arabic and Latin text never jumps around.
- Use the digits 0 to 9 in all languages, as in Morocco, and Arabic punctuation: ، ؛ ؟
- Simple Modern Standard Arabic that a child understands. **No Moroccan Arabic (Darija) and no Tamazight words, in any language.** Well-known names of objects and dishes, such as tajine or couscous, are fine.
- Choose one beautiful Arabic typeface that matches the Latin one in weight and character, with an open license, and bundle it. Never use letter-spacing, fake bold or fake italic on Arabic. Give Arabic text a little more line height and check that dots and marks are never cut.
- The wordmark stays **MIRAGE**. In Arabic, show **سراب** under it, in the Arabic typeface.
- Correct hamzas and agreement matter: I teach Arabic grammar, and I will notice.
- The drawings are never mirrored in Arabic.

## Screens

**1. Home**
- The MIRAGE wordmark, the tagline, the teams (avatar, name, color), the number of teams, the number of drawings (11, 17 or 23), the level, and one clear Play button.
- The sun is there, half asleep on the horizon. It opens one eye when someone touches it.
- Links to Rules and Settings.
- A footer that is always visible on this screen: **"Made by Abdelhakim Zetati"** (French: **« Créé par Abdelhakim Zetati »**, Arabic: **«من إنجاز Abdelhakim Zetati»**) with an elegant, thin gray infinity sign (∞), drawn as an SVG. A slow light may travel along its line.

**2. Teams**
- An avatar, a name and a color for each team.
- Avatars: 8 original emblems drawn as thin-line SVGs, one family, like engraved seals: moon, flame, wave, key, palm, star, crown, eye.
- Colors: 8 deep, muted tones: ivory, champagne, oxblood, emerald, sapphire, smoke, plum and petrol. Two teams can't pick the same avatar or the same color.
- Default names: Atlas, Oasis, Dune, Medina (French: Atlas, Oasis, Dune, Médina; Arabic: الأطلس، الواحة، الكثيب، المدينة).
- The avatar follows the team everywhere: on its button, next to its score and on the result screen. When a team is wrong, its avatar gets a small sunburn: it turns copper for the next drawing.

**3. Game**
- The drawing is the hero: very large, in the upper part. Under it, the horizon with the sun, then the teams with their avatars and scores.
- The points are easy to read near the sun, and the sun's height says the same thing. The sun's answer is written next to it.
- Also the drawing number (3 / 11) and a small Pause button. Nothing else.

**4. Answer**
- The line of the drawing turns from ivory to copper, from its first point to its last, and the drawing comes alive for one second with one small, elegant movement: the snail slides, the umbrella opens a little, the bicycle rolls. Use a few reusable movements (slide, sway, roll, breathe, open, turn) and choose one for each drawing.
- The word in the three languages, the fact, and the Right and Wrong buttons. The sun reacts to the choice, the score changes, then Next.

**5. Result**
- The winning team with its avatar, all scores, a small gallery of the drawings from this game, and one funny fact from the match, such as "Atlas believed the sun 4 times".
- A large Play again button and a small Home button.

**6. Rules:** a full page, opened from Home and from the pause screen. Opening it during a game keeps the game paused.
- At the top, the snail draws itself in a loop while the sun sinks and the points go down from 6 to 1, so people understand without reading.
- Under it, the six rules below, each with a small icon. Large text, one idea per line.
- Then a small table of the four speeds: a new line about every 9, 6, 4 or 3 seconds. The current speed is highlighted and can be changed here.
- On a computer, it also shows the key of each team.

| | English | French | Arabic |
|---|---|---|---|
| 1 | A drawing appears in 6 lines. Guess what it is. | Un dessin apparaît en 6 traits. Devinez ce que c'est. | يظهر رسم في 6 خطوط. خمّنوا ما هو. |
| 2 | The first line is worth 6 points. Each new line takes 1 point away. | Au premier trait, le dessin vaut 6 points. Chaque nouveau trait enlève 1 point. | الخط الأول يساوي 6 نقاط، وكل خط جديد ينقص نقطة واحدة. |
| 3 | You know it? Press your team's button. The drawing stops. | Vous avez trouvé ? Appuyez sur le bouton de votre équipe. Le dessin s'arrête. | عرفتم الجواب؟ اضغطوا زر فريقكم، فيتوقف الرسم. |
| 4 | You have 8 seconds to say your answer out loud. | Vous avez 8 secondes pour dire votre réponse à voix haute. | أمامكم 8 ثوانٍ لتقولوا جوابكم بصوت عالٍ. |
| 5 | Right: you win the points. Wrong: all the other teams win them! | Juste : vous gagnez les points. Faux : toutes les autres équipes les gagnent ! | جواب صحيح: تربحون النقاط. جواب خاطئ: تربحها كل الفرق الأخرى! |
| 6 | Don't trust the sun. It is always wrong. | Ne faites pas confiance au soleil. Il se trompe toujours. | لا تثقوا بالشمس، فهي مخطئة دائمًا. |

**7. Settings:** number of drawings (11, 17 or 23, the same setting as on Home), language, speed (very slow, slow, normal, fast), sound, and "forget the drawings we have already seen".

## Name and logo

The logo is a copper sun setting on the horizon, with its reflection as three thin lines that get shorter. In the wordmark, the copper line inside the A is the horizon. Use these exact drawings. Don't redesign them.

`icon.svg`:

```svg
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 240" role="img" aria-label="MIRAGE">
  <rect width="240" height="240" fill="#14131A"/>
  <path d="M52 119a68 68 0 0 1 136 0z" fill="#C98A5E"/>
  <g stroke="#F2ECE0" stroke-linecap="round">
    <path d="M56 136h128" stroke-width="7"/>
    <path d="M65 156h110" stroke-width="6"/>
    <path d="M82 175h76" stroke-width="5"/>
  </g>
</svg>
```

`wordmark.svg`:

```svg
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 432 80" role="img" aria-label="MIRAGE">
  <g fill="none" stroke="#F2ECE0" stroke-width="5" stroke-linecap="round" stroke-linejoin="round">
    <path d="M8 72L32 8L56 50L80 8L104 72"/>
    <path d="M134 8v64"/>
    <path d="M164 72V8h20a18 18 0 0 1 0 36h-20M186 44l19 28"/>
    <path d="M226 72l26-64l26 64"/>
    <path d="M353 18A32 32 0 1 0 362 42H334"/>
    <path d="M424 8h-34v64h34M390 40h28"/>
  </g>
  <path d="M241 50h22" stroke="#C98A5E" stroke-width="5" stroke-linecap="round"/>
</svg>
```

- Make the favicon and the app icons (180, 192 and 512 px PNG) from `icon.svg`. Keep the background square.
- When the app opens, the sun rises slowly behind the horizon, then the three lines of its reflection appear one by one. Under 1.5 seconds, and skippable.

## The sun

The sun of the logo is alive, and it is a liar. It is the only character in the game and the reason people laugh.

This sheet shows four of its moods. Keep exactly this style: one flat copper circle, two tiny dark eyes, no mouth, no arms, no rays.

`sun.svg`:

```svg
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 960 175">
  <rect width="960" height="175" fill="#14131A"/>
  <g id="points-6" transform="translate(0 0)"><clipPath id="c56smug"><path d="M0-60h240v178H0z"/></clipPath><g clip-path="url(#c56smug)"><circle cx="120" cy="56" r="60" fill="#C98A5E"/><path d="M96 45h14a7 7 0 0 1-14 0z" fill="#14131A"/><path d="M130 45h14a7 7 0 0 1-14 0z" fill="#14131A"/></g><path d="M14 118H226" stroke="#F2ECE0" stroke-width="1.500" opacity=".35"/><path d="M95 131H145" stroke="#F2ECE0" stroke-width="5" stroke-linecap="round"/><path d="M100 145H140" stroke="#F2ECE0" stroke-width="4" stroke-linecap="round"/><path d="M107 158H133" stroke="#F2ECE0" stroke-width="3" stroke-linecap="round"/></g>
  <g id="points-3" transform="translate(240 0)"><clipPath id="c100smug"><path d="M0-60h240v178H0z"/></clipPath><g clip-path="url(#c100smug)"><circle cx="120" cy="100" r="60" fill="#C98A5E"/><path d="M105 91h14a7 7 0 0 1-14 0z" fill="#14131A"/><path d="M139 91h14a7 7 0 0 1-14 0z" fill="#14131A"/></g><path d="M14 118H226" stroke="#F2ECE0" stroke-width="1.500" opacity=".35"/><path d="M66 131H174" stroke="#F2ECE0" stroke-width="5" stroke-linecap="round"/><path d="M77 145H163" stroke="#F2ECE0" stroke-width="4" stroke-linecap="round"/><path d="M91 158H149" stroke="#F2ECE0" stroke-width="3" stroke-linecap="round"/></g>
  <g id="points-1" transform="translate(480 0)"><clipPath id="c158wide"><path d="M0-60h240v178H0z"/></clipPath><g clip-path="url(#c158wide)"><circle cx="120" cy="158" r="60" fill="#C98A5E"/><ellipse cx="103" cy="109" rx="5" ry="7" fill="#14131A"/><ellipse cx="137" cy="109" rx="5" ry="7" fill="#14131A"/></g><path d="M14 118H226" stroke="#F2ECE0" stroke-width="1.500" opacity=".35"/><path d="M78 131H162" stroke="#F2ECE0" stroke-width="5" stroke-linecap="round"/><path d="M86 145H154" stroke="#F2ECE0" stroke-width="4" stroke-linecap="round"/><path d="M98 158H142" stroke="#F2ECE0" stroke-width="3" stroke-linecap="round"/></g>
  <g id="found" transform="translate(720 0)"><clipPath id="c74shut"><path d="M0-60h240v178H0z"/></clipPath><g clip-path="url(#c74shut)"><circle cx="120" cy="74" r="60" fill="#C98A5E"/><path d="M96 66q7 5 14 0" fill="none" stroke="#14131A" stroke-width="3" stroke-linecap="round"/><path d="M130 66q7 5 14 0" fill="none" stroke="#14131A" stroke-width="3" stroke-linecap="round"/></g><path d="M14 118H226" stroke="#F2ECE0" stroke-width="1.500" opacity=".35"/><path d="M81 131H159" stroke="#F2ECE0" stroke-width="5" stroke-linecap="round"/><path d="M89 145H151" stroke="#F2ECE0" stroke-width="4" stroke-linecap="round"/><path d="M100 158H140" stroke="#F2ECE0" stroke-width="3" stroke-linecap="round"/></g>
</svg>
```

- **It is the score.** At 6 points it stands whole on the horizon. With each new line it sinks one step. At 1 point, only its eyes look over the horizon.
- **It is always sure and always wrong.** It looks at the drawing, thinks for a moment, half closes its eyes and gives its answer.
- **It watches people.** When a team presses, it stops, opens its eyes wide and looks at that team.
- **Right answer:** it is offended, closes its eyes and sets in one movement.
- **Wrong answer:** it rises again, bigger and very proud.
- **Nobody answers:** it yawns and goes down slowly, disappointed by everyone.
- **Pause:** it sleeps.
- Everything is said with its height, its eyes and its timing. A small pause before a reaction is funnier than a big movement.
- Now and then it says one short line, dry and never mean. Write about 25 in each language, natural in each one, in a `lines` list in the language files. In Arabic, the sun is feminine and speaks that way. Examples:

| English | French | Arabic |
|---|---|---|
| I was only testing you. | Je vous testais, c'est tout. | كنت أختبركم فقط. |
| I'm the sun. I see everything. | Je suis le soleil. Je vois tout. | أنا الشمس. أرى كل شيء. |
| You believed me. Thank you. | Vous m'avez cru. Merci. | لقد صدّقتموني. شكرًا. |
| Nobody listens to me. | Personne ne m'écoute. | لا أحد يصغي إليّ. |
| I'm going down. It has nothing to do with you. | Je me couche. Rien à voir avec vous. | سأغرب الآن. لا علاقة لكم بالأمر. |

## Look and feel

- **The right balance: simple and luxurious, but alive and funny.** It belongs to a collection of two other games of mine. TRABO is a board game as calm and precious as a fine watch, where one pearl moves on a dark stone board. TIKBO is a fast duel with a nervous little bomb that has a face. This game must have the calm beauty of the first and the life of the second.
- **Luxury with a sense of humor**, like a fine watch with a wink. For adults first. Not a children's game, not an empty page.
- Colors come from the logo: night `#14131A`, ivory `#F2ECE0` and copper `#C98A5E`, plus a few dark neutrals for depth. Copper belongs to the sun and to what matters most.
- **The night feels like polished black stone or still water.** The drawing stands on the horizon and has a faint reflection under it. The reflection trembles slightly when a line lands or a team presses.
- **The line is a pleasure to watch.** It is fine and bright and draws itself like a hand that knows where it is going: slower in the curves, quicker in the straight parts, with a tiny point of light at its tip.
- An elegant display typeface for the name, the points and the answer, and a quiet one for everything else, with an Arabic typeface that matches. Bundle the font files so they work offline.
- Lots of empty space, thin lines and precise alignment, around a hero that is really large. No neon, purple gradients, glassmorphism, emoji or confetti.
- Motion has weight and life. The sun is heavy and a little lazy, buttons sink under the finger, and scores turn like a watch part. Respect `prefers-reduced-motion`.
- **The end of a round is a small show:** one second of silence, the last line, the copper light running through the drawing, its small movement, and the sun's face.
- **The last drawing feels bigger:** the sky becomes a little warmer, and the sun is nervous for the first time.
- Sound is short and soft, made with the Web Audio API: a brush on stone for each line, a low note for each team, a tiny sigh from the sun. The game must work perfectly with sound off.
- On a computer, use the whole width: the horizon goes from one edge to the other, and the drawing and the sun become monumental.

## How to draw a mirage

- The page is `viewBox="0 0 300 260"`. Stay between 6 and 294 horizontally, and 6 and 254 vertically.
- Exactly 6 lines, each one an SVG path string. One line may contain several `M` parts when they belong together, such as two eyes. Stroke only, no fill, round ends. Show them with a fine line, about 3 units wide.
- **Order is everything:** lines 1 and 2 must look like something else, line 3 keeps the doubt, line 4 or 5 gives it away, and line 6 is a fine last detail.
- When finished, the drawing must be recognized in one second. If it needs an explanation, redraw it.
- **Draw like an elegant engraving, not like a children's book:** true proportions, confident curves, one or two precise details. No smiles, no cartoon eyes, no cute faces, on animals or objects. Only the sun has a face.
- Fill the page well, keep it simple, and use smooth curves. Lines that should touch must really touch.
- Two different drawings must never look the same when finished.
- Every character and object is your own simple design. No known characters, logos or brands.

## How to write the texts

- `answer`: the word with its article, the way a person would say it.
- `guesses`: two short, wrong and very confident answers from the sun, with dry humor, that fit what is visible after line 1 and after line 3. They never contain the answer.
- `fact`: one surprising and **true** thing, at most 110 characters, interesting for an adult and clear for everyone. A dry joke at the end is welcome. Use only well-known facts that you are sure about. Avoid exact numbers and records when there is any doubt. If you aren't sure, choose another fact.
- The three languages share the same idea, but each one must sound natural and funny by itself, not translated word by word. If a joke or fact only works in one language, use a different one in the others.
- Kind to everyone and fine for all ages: no alcohol, violence, politics, religion or jokes about bodies.

## The 200 drawings

Format: `id level|English|French|Arabic|what the first lines look like`. A star means the drawing is already finished below. The last part is an idea; use a better one if you find it.

```
#animals 50
cat*1|a cat|un chat|قط|a mountain
snail*1|a snail|un escargot|حلزون|a lollipop
whale*1|a whale|une baleine|حوت|a hill
giraffe*2|a giraffe|une girafe|زرافة|a road
octopus*1|an octopus|une pieuvre|أخطبوط|a helmet
turtle*1|a turtle|une tortue|سلحفاة|an igloo
camel*2|a camel|un chameau|جمل|the letter M
dog 1|a dog|un chien|كلب|two leaves
rabbit 1|a rabbit|un lapin|أرنب|two long spoons
elephant 1|an elephant|un éléphant|فيل|a big vase
lion 1|a lion|un lion|أسد|a flower
horse 2|a horse|un cheval|حصان|a boot
cow 1|a cow|une vache|بقرة|a map with islands
sheep 1|a sheep|un mouton|خروف|a cloud
goat 2|a goat|une chèvre|ماعز|a slice of melon
donkey 2|a donkey|un âne|حمار|two carrots
hen 1|a hen|une poule|دجاجة|a mitten
duck 1|a duck|un canard|بطة|the number 2
penguin 1|a penguin|un manchot|بطريق|a bowling pin
owl 1|an owl|un hibou|بومة|two donuts
parrot 2|a parrot|un perroquet|ببغاء|a comma
flamingo 1|a flamingo|un flamant rose|نحام وردي|the letter S
peacock 2|a peacock|un paon|طاووس|a hand fan
butterfly 1|a butterfly|un papillon|فراشة|the number 8
bee 1|a bee|une abeille|نحلة|a striped sweater
ladybug 1|a ladybug|une coccinelle|دعسوقة|half a watermelon
spider 1|a spider|une araignée|عنكبوت|a button on a thread
ant 2|an ant|une fourmi|نملة|three stones
fish 1|a fish|un poisson|سمكة|a leaf
shark 1|a shark|un requin|قرش|a sail
dolphin 2|a dolphin|un dauphin|دلفين|a banana
crab 1|a crab|un crabe|سلطعون|a sandwich
jellyfish 1|a jellyfish|une méduse|قنديل البحر|a lampshade
starfish 2|a starfish|une étoile de mer|نجم البحر|a gingerbread man
seahorse 2|a seahorse|un hippocampe|فرس البحر|a coat hook
frog 1|a frog|une grenouille|ضفدع|binoculars
crocodile 1|a crocodile|un crocodile|تمساح|a saw
snake 1|a snake|un serpent|ثعبان|a winding road
chameleon 3|a chameleon|un caméléon|حرباء|a snail shell
dinosaur 2|a dinosaur|un dinosaure|ديناصور|a mountain range
kangaroo 3|a kangaroo|un kangourou|كنغر|a big sock
bear 1|a bear|un ours|دب|a cooking pot
panda 1|a panda|un panda|باندا|sunglasses
monkey 1|a monkey|un singe|قرد|a heart
mouse 1|a mouse|une souris|فأر|a drop of water
hedgehog 1|a hedgehog|un hérisson|قنفذ|a hairbrush
squirrel 2|a squirrel|un écureuil|سنجاب|a big feather
fox 2|a fox|un renard|ثعلب|an envelope
bat 2|a bat|une chauve-souris|خفاش|a broken umbrella
zebra 2|a zebra|un zèbre|حمار وحشي|a barcode
#home 40
umbrella*1|an umbrella|un parapluie|مظلة|a bridge
key*1|a key|une clé|مفتاح|a plate
guitar*2|a guitar|une guitare|قيثارة|a pear
scissors 1|scissors|des ciseaux|مقص|two balloons
chair 1|a chair|une chaise|كرسي|the letter h
bed 1|a bed|un lit|سرير|a fence
lamp 1|a lamp|une lampe|مصباح مكتب|a skirt
light-bulb 2|a light bulb|une ampoule|مصباح كهربائي|a pear
candle 1|a candle|une bougie|شمعة|a chimney
clock 1|a clock|une horloge|ساعة حائط|a plate
alarm-clock 1|an alarm clock|un réveil|منبه|a beetle
phone 1|a phone|un téléphone|هاتف|a bar of soap
television 1|a television|une télévision|تلفاز|a fish tank
laptop 1|a laptop|un ordinateur portable|حاسوب محمول|an open book
washing-machine 2|a washing machine|une machine à laver|غسالة|a big camera
fridge 2|a fridge|un réfrigérateur|ثلاجة|a door
iron 3|an iron|un fer à repasser|مكواة|a boat
vacuum-cleaner 3|a vacuum cleaner|un aspirateur|مكنسة كهربائية|an elephant
toothbrush 1|a toothbrush|une brosse à dents|فرشاة أسنان|a long bridge
comb 2|a comb|un peigne|مشط|a piano
mirror 2|a hand mirror|un miroir à main|مرآة يد|a tennis racket
bathtub 1|a bathtub|une baignoire|حوض استحمام|a bowl of soup
toilet 1|a toilet|des toilettes|مرحاض|a throne
broom 2|a broom|un balai|مكنسة|a palm tree
bucket 1|a bucket|un seau|دلو|a hat upside down
spoon 1|a spoon|une cuillère|ملعقة|a magnifying glass
fork 1|a fork|une fourchette|شوكة|a rake
cup 1|a cup|une tasse|فنجان|an ear
book 1|a book|un livre|كتاب|a bird
pencil 1|a pencil|un crayon|قلم رصاص|a rocket
ladder 1|a ladder|une échelle|سلم|a railway
hammer 1|a hammer|un marteau|مطرقة|the letter T
football 1|a football|un ballon de foot|كرة قدم|a planet
kite 1|a kite|un cerf-volant|طائرة ورقية|a stingray
drum 2|a drum|un tambour|طبل|a cake
piano 2|a piano|un piano|بيانو|a zebra crossing
trumpet 3|a trumpet|une trompette|بوق|a funnel
gift 1|a gift|un cadeau|هدية|a window
suitcase 2|a suitcase|une valise|حقيبة سفر|a toaster
camera 2|a camera|un appareil photo|آلة تصوير|a washing machine
#food 30
egg*1|a fried egg|un œuf au plat|بيضة مقلية|a cloud
ice-cream*1|an ice cream|une glace|مثلجات|the letter V
pizza*1|a slice of pizza|une part de pizza|قطعة بيتزا|a slide
apple 1|an apple|une pomme|تفاحة|a heart
banana 1|a banana|une banane|موزة|a smile
watermelon 1|a slice of watermelon|une tranche de pastèque|قطعة بطيخ أحمر|a boat
pineapple 1|a pineapple|un ananas|أناناس|a hedgehog
strawberry 1|a strawberry|une fraise|فراولة|a heart
grapes 1|grapes|du raisin|عنب|a bunch of balloons
cherries 1|cherries|des cerises|كرز|earrings
pear 2|a pear|une poire|إجاصة|a light bulb
lemon 2|a lemon|un citron|ليمونة|an eye
carrot 1|a carrot|une carotte|جزرة|an icicle
mushroom 1|a mushroom|un champignon|فطر|an umbrella
onion 3|an onion|un oignon|بصلة|a palace dome
corn 2|corn on the cob|un épi de maïs|ذرة|a candle flame
chili 2|a chili pepper|un piment|فلفل حار|an elf's shoe
avocado 2|an avocado|un avocat|أفوكادو|a guitar
baguette 2|a baguette|une baguette|خبز فرنسي|a canoe
croissant 2|a croissant|un croissant|كرواسون|the moon
burger 1|a burger|un hamburger|برغر|a turtle
fries 1|French fries|des frites|بطاطس مقلية|a pencil case
donut 1|a donut|un donut|دونات|a wheel
cupcake 1|a cupcake|un cupcake|كعكة صغيرة|a chef's hat
birthday-cake 1|a birthday cake|un gâteau d'anniversaire|كعكة عيد ميلاد|a drum
cheese 1|cheese|du fromage|جبن|a ramp
popcorn 2|popcorn|du pop-corn|فشار|a sheep in a box
candy 1|a candy|un bonbon|حلوى|a bow tie
lollipop 2|a lollipop|une sucette|مصاصة|a snail shell
spaghetti 2|spaghetti|des spaghettis|سباغيتي|a bird's nest
#transport 25
bicycle*1|a bicycle|un vélo|دراجة|glasses
rocket*1|a rocket|une fusée|صاروخ فضائي|a pencil
car 1|a car|une voiture|سيارة|a hat
bus 1|a bus|un bus|حافلة|a loaf of bread
train 1|a train|un train|قطار|a house
truck 1|a truck|un camion|شاحنة|a fridge lying down
tractor 2|a tractor|un tracteur|جرار|a big donut
motorcycle 2|a motorcycle|une moto|دراجة نارية|glasses
scooter 2|a kick scooter|une trottinette|دراجة قدم|the letter L
airplane 1|an airplane|un avion|طائرة|a fish
helicopter 1|a helicopter|un hélicoptère|مروحية|a tadpole
hot-air-balloon 1|a hot-air balloon|une montgolfière|منطاد|a light bulb
sailboat 1|a sailboat|un voilier|قارب شراعي|a party hat
submarine 2|a submarine|un sous-marin|غواصة|a whale
skateboard 2|a skateboard|un skateboard|لوح تزلج|a smile
traffic-light 1|a traffic light|un feu tricolore|إشارة مرور|a domino
chef 1|a chef|un cuisinier|طباخ|a cloud
firefighter 3|a firefighter|un pompier|رجل إطفاء|a bell
astronaut 2|an astronaut|un astronaute|رائد فضاء|a goldfish bowl
magician 2|a magician|un magicien|ساحر خفة|a chimney
painter 3|a painter|un peintre|رسام|a pancake
builder 3|a builder|un ouvrier du bâtiment|عامل بناء|half a melon
doctor 2|a doctor|un médecin|طبيب|a necklace
clown 1|a clown|un clown|مهرج|two clouds
pirate 1|a pirate|un pirate|قرصان|a paper boat
#nature 20
moon*1|the moon|la lune|القمر|the letter C
cactus*1|a cactus|un cactus|صبار|a finger
sun 1|the sun|le soleil|الشمس|a fried egg
star 1|a star|une étoile|نجمة|the letter A
cloud 2|a cloud|un nuage|سحابة|a sheep
rainbow 1|a rainbow|un arc-en-ciel|قوس قزح|a tunnel
lightning 1|lightning|un éclair|برق|the letter Z
snowman 1|a snowman|un bonhomme de neige|رجل ثلج|the number 8
snowflake 2|a snowflake|un flocon de neige|ندفة ثلج|a plus sign
volcano 1|a volcano|un volcan|بركان|a skirt
mountain 2|a mountain|une montagne|جبل|a cat's ear
island 2|an island|une île|جزيرة|a turtle
palm-tree 1|a palm tree|un palmier|نخلة|a firework
tree 1|a tree|un arbre|شجرة|broccoli
flower 1|a flower|une fleur|زهرة|a propeller
sunflower 2|a sunflower|un tournesol|دوار الشمس|a lion
saturn 2|Saturn|Saturne|زحل|a hat
earth 2|the Earth|la Terre|الأرض|a football
wave 3|a wave|une vague|موجة|a hook
tornado 3|a tornado|une tornade|إعصار|a spinning top
#morocco 20
tajine*1|a tajine|un tajine|طاجين|a volcano
teapot*2|a Moroccan teapot|une théière marocaine|إبريق شاي مغربي|an open mouth
babouche 1|a babouche slipper|une babouche|نعل مغربي|a canoe
fez 2|a fez|un fez|طربوش|a bucket upside down
lantern 2|a Moroccan lantern|une lanterne marocaine|فانوس مغربي|a birdcage
mint-tea 1|a glass of mint tea|un verre de thé à la menthe|كأس شاي بالنعناع|a flower vase
couscous 1|a dish of couscous|un plat de couscous|طبق كسكس|a snowy mountain
olive-tree 2|an olive tree|un olivier|شجرة زيتون|a cloud
gazelle-horn 3|a gazelle horn pastry|une corne de gazelle|كعب الغزال|a smile
dates 2|dates|des dattes|تمر|beetles
argan-goats 3|goats in an argan tree|des chèvres dans un arganier|ماعز فوق شجرة أركان|a cloud with legs
hassan-tower 3|the Hassan Tower|la tour Hassan|صومعة حسان|a chess piece
moroccan-door 2|a Moroccan door|une porte marocaine|باب مغربي|a keyhole
rug 2|a Moroccan rug|un tapis marocain|سجادة مغربية|a playing card
oud 3|an oud|un oud|عود|half a pear
darbuka 2|a darbuka|une darbouka|دربكة|an hourglass
spices 3|a pile of spices|un tas d'épices|توابل|a party hat
djellaba 2|a djellaba|une djellaba|جلباب مغربي|a ghost
zellige 3|a zellige tile|un carreau de zellige|زليج|a snowflake
kasbah 3|a kasbah|une kasbah|قصبة|a row of teeth
#body 15
glasses*1|a pair of glasses|des lunettes|نظارات|a bicycle
hand 1|a hand|une main|يد|a cactus
foot 1|a foot|un pied|قدم|a big bean
eye 1|an eye|un œil|عين|a fish
ear 2|an ear|une oreille|أذن|a seashell
nose 2|a nose|un nez|أنف|the letter L
mouth 1|a mouth|une bouche|فم|a bow
tooth 1|a tooth|une dent|سن|a ghost
moustache 1|a moustache|une moustache|شارب|a flying bird
t-shirt 1|a T-shirt|un tee-shirt|قميص قصير|a jigsaw piece
trousers 1|trousers|un pantalon|سروال|a tall door
dress 1|a dress|une robe|فستان|a bell
sock 1|a sock|une chaussette|جورب|the letter L
shoe 1|a shoe|une chaussure|حذاء|a whale
tie 2|a tie|une cravate|ربطة عنق|a long kite
```

## The 20 finished samples

They set the quality for all the others. Use them exactly.

`data/drawings.json`:

```json
[
  {"id": "cat", "category": "animals", "level": 1, "lines": ["M62 112L88 42L126 82", "M174 82L212 42L238 112", "M126 82Q150 76 174 82", "M62 112C44 176 92 224 150 224C208 224 256 176 238 112", "M20 140L78 150M20 180L78 170M280 140L222 150M280 180L222 170", "M102 136q10-12 20 0q-10 12-20 0M178 136q10-12 20 0q-10 12-20 0M142 164h16l-8 9zM150 173v8M150 181q-6 9-16 7M150 181q6 9 16 7"]},
  {"id": "snail", "category": "animals", "level": 1, "lines": ["M172 120c0-9 13-9 13 2c0 17-29 17-29-3c0-28 48-28 48 5c0 40-68 40-68-7c0-54 90-54 90 9c0 34-22 56-56 56", "M170 182H40", "M170 182c34 4 66 10 92 0", "M40 182c-14-14-6-52 14-52c22 0 14 34 46 40", "M50 130L36 92M62 132L68 92", "M41 86a5 5 0 1 0-10 0a5 5 0 1 0 10 0M73 86a5 5 0 1 0-10 0a5 5 0 1 0 10 0M64 170q26 5 52 3M84 160q18 5 36 4"]},
  {"id": "whale", "category": "animals", "level": 1, "lines": ["M40 170C40 90 110 70 170 84C210 94 232 122 250 120", "M40 170C42 194 70 202 120 204C180 206 244 190 252 126", "M44 172C70 188 110 188 134 176", "M88 144a4 4 0 1 0-8 0a4 4 0 1 0 8 0M150 188c4 22 22 30 40 26c-6-8-8-18-8-28", "M250 120C246 100 256 84 272 78C274 94 270 104 264 112C276 110 286 116 290 126C276 134 262 132 252 126", "M112 76V50M112 50C108 26 82 28 80 44M112 50C116 26 142 28 144 44"]},
  {"id": "giraffe", "category": "animals", "level": 2, "lines": ["M118 236C124 180 122 130 132 92", "M176 236C172 190 168 150 166 118", "M134 200q8-10 18 0q-4 14-18 0M150 166q10-6 12 6q-12 8-12-6M136 140q8-6 12 4q-8 8-12-4", "M132 92C126 62 156 52 176 62L222 84C238 94 226 116 208 114L166 118", "M146 60L140 38M164 56L166 34M145 33a5 5 0 1 0-10 0a5 5 0 1 0 10 0M171 29a5 5 0 1 0-10 0a5 5 0 1 0 10 0M134 78L104 64Q110 86 132 88", "M166 80q7-7 14 0M218 92h1M129 104l-9-3M127 124l-9-2M126 144l-9-2M125 164l-9-1M123 184l-9-1"]},
  {"id": "octopus", "category": "animals", "level": 1, "lines": ["M86 140C76 50 224 50 214 140", "M86 140C84 170 60 168 48 150M214 140C216 170 240 168 252 150", "M100 150C100 200 66 212 50 190M200 150C200 200 234 212 250 190", "M122 158C124 214 100 232 82 222M178 158C176 214 200 232 218 222M150 160C148 190 158 200 150 226", "M136 108a10 10 0 1 0-20 0a10 10 0 1 0 20 0M184 108a10 10 0 1 0-20 0a10 10 0 1 0 20 0M121 108h10M169 108h10", "M92 176h1M84 188h1M208 176h1M216 188h1M116 186h1M110 204h1M184 186h1M190 204h1M256 92a6 6 0 1 0-12 0a6 6 0 1 0 12 0M270 70a4 4 0 1 0-8 0a4 4 0 1 0 8 0"]},
  {"id": "turtle", "category": "animals", "level": 1, "lines": ["M70 164C74 84 196 84 204 164", "M52 164H222", "M112 118L100 162M112 118H162M162 118L174 162M112 118L98 108M162 118L176 108", "M84 164v24q12 10 24 0v-24M168 164v24q12 10 24 0v-24", "M204 150C214 110 262 108 262 136C262 160 236 164 218 164", "M242 128q5-4 10 0M262 146h-12M52 164L34 174M84 140l12 8M190 140l-12 8"]},
  {"id": "camel", "category": "animals", "level": 2, "lines": ["M66 140C76 76 112 76 124 128C136 70 178 72 190 138", "M66 140C60 176 80 182 128 182C160 182 176 178 186 168", "M80 178V236M100 182V236M156 181V236M176 174V236", "M190 138C214 160 226 130 222 96C220 72 246 66 262 76C280 84 276 100 260 100C246 100 242 104 242 118C242 160 214 186 186 168", "M66 140C50 150 50 166 48 178M230 74l-4-14l12 8", "M250 82v4M272 92h-12M42 178l6 10l6-10"]},
  {"id": "umbrella", "category": "home", "level": 1, "lines": ["M40 140C44 70 96 40 150 40C204 40 256 70 260 140", "M40 140q18-22 37 0q18-22 36 0q18-22 37 0q18-22 37 0q18-22 36 0q18-22 37 0", "M150 40C112 62 113 110 113 140M150 40C188 62 187 110 187 140", "M150 140V210", "M150 210c0 26-36 26-36 2", "M150 40V26M60 186l-6 16M88 210l-6 16M222 184l-6 16M246 212l-6 16"]},
  {"id": "key", "category": "home", "level": 1, "lines": ["M128 130a44 44 0 1 0-88 0a44 44 0 1 0 88 0", "M102 130a18 18 0 1 0-36 0a18 18 0 1 0 36 0", "M127 122H262", "M127 138H206M262 122V138", "M206 138v26h16v-14h12v14h16v-26h12", "M54 112q8-14 22-18M272 96l10-10M278 130h14M272 164l10 10"]},
  {"id": "guitar", "category": "home", "level": 2, "lines": ["M150 118C112 108 104 148 122 162C86 176 92 240 150 240C208 240 214 176 178 162C196 148 188 108 150 118Z", "M166 176a16 16 0 1 0-32 0a16 16 0 1 0 32 0", "M132 214H168", "M138 114V46M162 114V46", "M138 46L132 16H168L162 46M130 24h-10M132 36h-10M170 24h10M168 36h10", "M145 46V214M155 46V214"]},
  {"id": "egg", "category": "food", "level": 1, "lines": ["M72 96C100 66 130 96 156 84C194 70 212 110 192 134C206 164 170 188 142 174C116 192 76 186 74 156C44 148 46 104 72 96Z", "M152 130a24 24 0 1 0-48 0a24 24 0 1 0 48 0", "M114 126q3-10 12-12", "M220 130a96 96 0 1 0-192 0a96 96 0 1 0 192 0", "M219 118H280q12 12 0 24H219", "M262 130h10M56 84l-8-5M196 176l8 5M122 196v10M120 62V52"]},
  {"id": "ice-cream", "category": "food", "level": 1, "lines": ["M104 118L150 236L196 118", "M104 118H196", "M98 118C84 66 216 66 202 118", "M114 84C106 34 194 34 186 84", "M160 36a10 10 0 1 0-20 0a10 10 0 1 0 20 0M150 26q6-14 18-14", "M118 154L160 118M132 190L184 132M182 154L140 118M168 190L116 132"]},
  {"id": "pizza", "category": "food", "level": 1, "lines": ["M60 84L150 234", "M240 84L150 234", "M60 84C40 56 100 44 150 44C200 44 260 56 240 84C200 70 100 70 60 84Z", "M137 112a13 13 0 1 0-26 0a13 13 0 1 0 26 0M191 120a13 13 0 1 0-26 0a13 13 0 1 0 26 0M162 172a12 12 0 1 0-24 0a12 12 0 1 0 24 0", "M92 137v24q6 8 12 0M208 137v22q-6 8-12 0", "M136 92q14-12 28 0q-14 12-28 0M100 30q-6-8 0-16M200 30q6-8 0-16"]},
  {"id": "bicycle", "category": "transport", "level": 1, "lines": ["M124 170a44 44 0 1 0-88 0a44 44 0 1 0 88 0", "M264 170a44 44 0 1 0-88 0a44 44 0 1 0 88 0", "M80 170L118 108H194L146 170H80", "M220 170L188 84", "M188 84h-14M188 84q22-6 24 10M118 108l-8-22M94 86h30", "M155 170a9 9 0 1 0-18 0a9 9 0 1 0 18 0M151 178l10 18M153 198h18M141 162l-8-14M123 146h18"]},
  {"id": "rocket", "category": "transport", "level": 1, "lines": ["M116 180V96C116 60 134 36 150 22C166 36 184 60 184 96V180Z", "M119 84H181", "M168 120a18 18 0 1 0-36 0a18 18 0 1 0 36 0", "M116 136L84 172V206L116 180M184 136L216 172V206L184 180", "M130 180C122 210 140 214 150 242C160 214 178 210 170 180", "M60 60v16M52 68h16M244 90v16M236 98h16M52 130v12M46 136h12"]},
  {"id": "moon", "category": "nature", "level": 1, "lines": ["M176 30C50 30 50 230 176 230", "M176 30C120 80 120 180 176 230", "M92 112q9 8 18 0", "M116 160a8 8 0 1 0-16 0a8 8 0 1 0 16 0M116 192a4 4 0 1 0-8 0a4 4 0 1 0 8 0", "M226 60l6 14l15 1l-12 10l4 15l-13-8l-13 8l4-15l-12-10l15-1Z", "M206 176h22l-22 24h22M246 140h15l-15 17h15"]},
  {"id": "cactus", "category": "nature", "level": 1, "lines": ["M122 196V84C122 44 178 44 178 84V196", "M96 196H204V212H96Z", "M106 212L114 244H186L194 212", "M122 150H98C74 150 74 132 74 104C74 90 96 90 96 104V128H122", "M178 128H206V92C206 78 228 78 228 92C228 140 226 150 204 150H178", "M140 90l-6-6M160 110l6-6M140 140l-6-6M160 170l6-6M150 54q-16-10-4-18q4-12 12 0q12 6-4 18"]},
  {"id": "tajine", "category": "morocco", "level": 1, "lines": ["M70 172C112 140 132 100 138 62", "M230 172C188 140 168 100 162 62", "M138 62c-12-24 36-24 24 0", "M48 172H252", "M48 172c8 30 28 42 52 42h100c24 0 44-12 52-42", "M102 158l12-14l12 14l12-14l12 14l12-14l12 14l12-14l12 14M118 40q-10-12 0-22M184 40q10-12 0-22"]},
  {"id": "teapot", "category": "morocco", "level": 2, "lines": ["M108 96C70 112 62 176 104 200H190C232 176 224 112 186 96", "M108 96H186M114 96C118 62 176 62 180 96", "M120 200l-8 20M174 200l8 20M147 70v-8M154 55a7 7 0 1 0-14 0a7 7 0 1 0 14 0", "M72 126C20 104 22 196 76 182", "M218 150C246 144 236 96 268 86", "M80 150q11-12 22 0q11-12 22 0q11-12 22 0q11-12 22 0q11-12 22 0q11-12 22 0M270 70q-8-10 0-20q8-10 0-20"]},
  {"id": "glasses", "category": "body", "level": 1, "lines": ["M137 125a42 42 0 1 0-84 0a42 42 0 1 0 84 0", "M247 125a42 42 0 1 0-84 0a42 42 0 1 0 84 0", "M72 118q6-16 20-18M182 118q6-16 20-18", "M137 120q13-16 26 0", "M54 114C40 98 36 86 22 94M246 114C260 98 264 86 278 94", "M150 142q-12 28 0 30q8 0 10-4M106 206q22-20 44-4q22-16 44 4"]}
]
```

The `drawings` part of `data/en.json`:

```json
{
  "cat": {"answer": "a cat", "guesses": ["A mountain!", "A crown! For a king with a flat head."], "fact": "Cats sleep for at least half of their life. Like some uncles."},
  "snail": {"answer": "a snail", "guesses": ["A lollipop!", "A cinnamon roll on a plate!"], "fact": "A garden snail has thousands of tiny teeth. And still no dentist."},
  "whale": {"answer": "a whale", "guesses": ["A hill!", "A very happy potato!"], "fact": "The blue whale is the heaviest animal alive today."},
  "giraffe": {"answer": "a giraffe", "guesses": ["A stick. Just a stick.", "A road full of holes!"], "fact": "A giraffe has seven bones in its neck. Exactly like you."},
  "octopus": {"answer": "an octopus", "guesses": ["A helmet!", "Grandpa's moustache!"], "fact": "An octopus has three hearts and blue blood."},
  "turtle": {"answer": "a turtle", "guesses": ["An igloo!", "Half a football on a table!"], "fact": "A turtle can't leave its shell. The shell is part of its skeleton."},
  "camel": {"answer": "a camel", "guesses": ["The letter M!", "A table with two hills on it!"], "fact": "Two humps: a Bactrian camel. One hump: a dromedary, the one you see in Morocco."},
  "umbrella": {"answer": "an umbrella", "guesses": ["A bridge!", "A jellyfish!"], "fact": "The word umbrella comes from the Latin word for shade."},
  "key": {"answer": "a key", "guesses": ["A plate!", "A lollipop with a hole!"], "fact": "The ancient Egyptians already used locks and keys made of wood."},
  "guitar": {"answer": "a guitar", "guesses": ["A pear!", "A very surprised face!"], "fact": "The strings alone are almost silent. The wooden box makes them loud."},
  "egg": {"answer": "a fried egg", "guesses": ["A cloud!", "An eye that didn't sleep!"], "fact": "Spin an egg on the table: a boiled one spins well, a raw one wobbles."},
  "ice-cream": {"answer": "an ice cream", "guesses": ["The letter V!", "An acorn!"], "fact": "Ice cream can hurt your head when it cools the roof of your mouth too fast."},
  "pizza": {"answer": "a slice of pizza", "guesses": ["A slide!", "A parachute!"], "fact": "A Margherita has the colors of the Italian flag: basil, mozzarella and tomato."},
  "bicycle": {"answer": "a bicycle", "guesses": ["A pancake!", "Broken glasses!"], "fact": "The first bicycles had no pedals. You pushed the ground with your feet."},
  "rocket": {"answer": "a rocket", "guesses": ["A pencil!", "A house for a very thin bird!"], "fact": "A rocket works even where there is no air, because it pushes its own gas backwards."},
  "moon": {"answer": "the moon", "guesses": ["The letter C!", "A sleepy banana!"], "fact": "Footprints on the Moon last for a very long time. There is no wind to erase them."},
  "cactus": {"answer": "a cactus", "guesses": ["A finger!", "A loaf of bread in a flowerpot!"], "fact": "The spines of a cactus are actually its leaves."},
  "tajine": {"answer": "a tajine", "guesses": ["A slide!", "A volcano with a hat!"], "fact": "Tajine is the name of the dish and also of the pot it cooks in."},
  "teapot": {"answer": "a Moroccan teapot", "guesses": ["An open mouth!", "A robot with small legs!"], "fact": "In Morocco, tea is poured from high up to make foam. And to show off a little."},
  "glasses": {"answer": "a pair of glasses", "guesses": ["A wheel!", "An owl!"], "fact": "Glasses were invented in Italy more than 700 years ago."}
}
```

The `drawings` part of `data/fr.json`:

```json
{
  "cat": {"answer": "un chat", "guesses": ["Une montagne !", "Une couronne ! Pour un roi à tête plate."], "fact": "Un chat dort au moins la moitié de sa vie. Comme certains tontons."},
  "snail": {"answer": "un escargot", "guesses": ["Une sucette !", "Un roulé à la cannelle sur une assiette !"], "fact": "Un escargot de jardin a des milliers de dents minuscules. Et toujours pas de dentiste."},
  "whale": {"answer": "une baleine", "guesses": ["Une colline !", "Une patate très contente !"], "fact": "La baleine bleue est l'animal le plus lourd qui vit aujourd'hui."},
  "giraffe": {"answer": "une girafe", "guesses": ["Un bâton. Juste un bâton.", "Une route pleine de trous !"], "fact": "Une girafe a sept os dans le cou. Exactement comme toi."},
  "octopus": {"answer": "une pieuvre", "guesses": ["Un casque !", "La moustache de papi !"], "fact": "Une pieuvre a trois cœurs et le sang bleu."},
  "turtle": {"answer": "une tortue", "guesses": ["Un igloo !", "Un demi-ballon sur une table !"], "fact": "Une tortue ne peut pas quitter sa carapace. Elle fait partie de son squelette."},
  "camel": {"answer": "un chameau", "guesses": ["La lettre M !", "Une table avec deux collines dessus !"], "fact": "Deux bosses : un chameau. Une seule bosse : un dromadaire, celui qu'on voit au Maroc."},
  "umbrella": {"answer": "un parapluie", "guesses": ["Un pont !", "Une méduse !"], "fact": "Le mot veut dire : qui pare la pluie. Comme le parasol pare le soleil."},
  "key": {"answer": "une clé", "guesses": ["Une assiette !", "Une sucette trouée !"], "fact": "Les Égyptiens de l'Antiquité utilisaient déjà des serrures et des clés en bois."},
  "guitar": {"answer": "une guitare", "guesses": ["Une poire !", "Un visage très surpris !"], "fact": "Les cordes seules s'entendent à peine. C'est la caisse en bois qui amplifie le son."},
  "egg": {"answer": "un œuf au plat", "guesses": ["Un nuage !", "Un œil qui n'a pas dormi !"], "fact": "Fais tourner un œuf sur la table : dur, il tourne bien. Cru, il tangue."},
  "ice-cream": {"answer": "une glace", "guesses": ["La lettre V !", "Un gland de chêne !"], "fact": "Une glace peut faire mal à la tête quand elle refroidit trop vite ton palais."},
  "pizza": {"answer": "une part de pizza", "guesses": ["Un toboggan !", "Un parachute !"], "fact": "La margherita a les couleurs du drapeau italien : basilic, mozzarella et tomate."},
  "bicycle": {"answer": "un vélo", "guesses": ["Une crêpe !", "Des lunettes cassées !"], "fact": "Les premiers vélos n'avaient pas de pédales. On poussait par terre avec les pieds."},
  "rocket": {"answer": "une fusée", "guesses": ["Un crayon !", "Une maison pour un oiseau très maigre !"], "fact": "Une fusée marche même sans air, car elle pousse son propre gaz vers l'arrière."},
  "moon": {"answer": "la lune", "guesses": ["La lettre C !", "Une banane fatiguée !"], "fact": "Les traces de pas restent très longtemps sur la Lune. Il n'y a pas de vent pour les effacer."},
  "cactus": {"answer": "un cactus", "guesses": ["Un doigt !", "Un pain dans un pot de fleurs !"], "fact": "Les épines d'un cactus sont en fait ses feuilles."},
  "tajine": {"answer": "un tajine", "guesses": ["Un toboggan !", "Un volcan avec un chapeau !"], "fact": "Le mot désigne à la fois le plat et le récipient dans lequel il cuit."},
  "teapot": {"answer": "une théière marocaine", "guesses": ["Une bouche ouverte !", "Un robot à petites jambes !"], "fact": "Au Maroc, on verse le thé de très haut pour faire de la mousse. Et un peu pour frimer."},
  "glasses": {"answer": "des lunettes", "guesses": ["Une roue !", "Un hibou !"], "fact": "Les lunettes ont été inventées en Italie il y a plus de 700 ans."}
}
```

The `drawings` part of `data/ar.json`:

```json
{
  "cat": {"answer": "قط", "guesses": ["جبل!", "تاج! لملك رأسه مسطّح."], "fact": "ينام القط نصف حياته على الأقل. مثل بعض الأخوال."},
  "snail": {"answer": "حلزون", "guesses": ["مصاصة!", "كعكة بالقرفة في صحن!"], "fact": "للحلزون آلاف الأسنان الصغيرة جدًّا. ومع ذلك لا يزور طبيب الأسنان."},
  "whale": {"answer": "حوت", "guesses": ["تلّة!", "حبة بطاطس سعيدة جدًّا!"], "fact": "الحوت الأزرق هو أثقل حيوان يعيش اليوم."},
  "giraffe": {"answer": "زرافة", "guesses": ["عصا. مجرد عصا.", "طريق مليء بالحفر!"], "fact": "في رقبة الزرافة سبع عظام. مثلك تمامًا."},
  "octopus": {"answer": "أخطبوط", "guesses": ["خوذة!", "شارب جدي!"], "fact": "للأخطبوط ثلاثة قلوب ودم أزرق."},
  "turtle": {"answer": "سلحفاة", "guesses": ["كوخ من الثلج!", "نصف كرة على طاولة!"], "fact": "لا تستطيع السلحفاة مغادرة درعها، فهو جزء من هيكلها العظمي."},
  "camel": {"answer": "جمل", "guesses": ["موجتان!", "طاولة فوقها تلّتان!"], "fact": "الجمل ذو السنامين يعيش في آسيا. أما جمل المغرب فله سنام واحد."},
  "umbrella": {"answer": "مظلة", "guesses": ["جسر!", "قنديل بحر!"], "fact": "كلمة مظلة مشتقة من الظل. والظل من الشمس، لا من المطر!"},
  "key": {"answer": "مفتاح", "guesses": ["صحن!", "مصاصة مثقوبة!"], "fact": "استعمل المصريون القدماء أقفالًا ومفاتيح من الخشب."},
  "guitar": {"answer": "قيثارة", "guesses": ["إجاصة!", "وجه مندهش جدًّا!"], "fact": "صوت الأوتار وحدها ضعيف جدًّا. الصندوق الخشبي هو الذي يقوّيه."},
  "egg": {"answer": "بيضة مقلية", "guesses": ["سحابة!", "عين لم تنم!"], "fact": "أدر بيضة على الطاولة: المسلوقة تدور جيدًا، والنيئة تتمايل."},
  "ice-cream": {"answer": "مثلجات", "guesses": ["منقار طائر!", "حبة بلوط!"], "fact": "قد تؤلمك المثلجات في رأسك عندما تبرّد سقف فمك بسرعة."},
  "pizza": {"answer": "قطعة بيتزا", "guesses": ["زحليقة!", "مظلة هبوط!"], "fact": "ألوان بيتزا مارغريتا هي ألوان علم إيطاليا: ريحان وجبن وطماطم."},
  "bicycle": {"answer": "دراجة", "guesses": ["فطيرة!", "نظارات مكسورة!"], "fact": "كانت الدراجات الأولى بلا دواسات. كان الراكب يدفع الأرض بقدميه."},
  "rocket": {"answer": "صاروخ فضائي", "guesses": ["قلم رصاص!", "بيت لطائر نحيف جدًّا!"], "fact": "يعمل الصاروخ حتى بدون هواء، لأنه يدفع غازه إلى الخلف."},
  "moon": {"answer": "القمر", "guesses": ["قوس!", "موزة متعبة!"], "fact": "تبقى آثار الأقدام على القمر مدة طويلة جدًّا، فلا ريح هناك تمحوها."},
  "cactus": {"answer": "صبار", "guesses": ["إصبع!", "خبز في أصيص زهور!"], "fact": "أشواك الصبار هي في الحقيقة أوراقه."},
  "tajine": {"answer": "طاجين", "guesses": ["زحليقة!", "بركان بقبعة!"], "fact": "كلمة طاجين تدل على الطبق وعلى الإناء الذي يُطهى فيه."},
  "teapot": {"answer": "إبريق شاي مغربي", "guesses": ["فم مفتوح!", "إنسان آلي بساقين قصيرتين!"], "fact": "في المغرب يُصبّ الشاي من الأعلى لتتكوّن الرغوة. وللتباهي قليلًا أيضًا."},
  "glasses": {"answer": "نظارات", "guesses": ["عجلة!", "بومة!"], "fact": "اختُرعت النظارات في إيطاليا قبل أكثر من 700 سنة."}
}
```

## The checker

Use this tested page as `check.html`. It shows all six steps of every drawing and lists the problems. It is a tool for us, so don't link it from the game.

```html
<!doctype html>
<meta charset="utf-8">
<title>Drawing check</title>
<style>
  body { font: 16px system-ui; margin: 16px; color: #1f2a44; }
  #errors { white-space: pre-line; color: #b3261e; }
  .drawing { margin: 0 0 20px; }
  .steps { display: grid; grid-template-columns: repeat(6, 1fr); gap: 4px; }
  svg { width: 100%; background: #fff; border: 1px solid #ccc; }
  path { fill: none; stroke: #1f2a44; stroke-width: 5; stroke-linecap: round; stroke-linejoin: round; }
</style>
<h1 id="summary">Checking…</h1>
<p id="errors"></p>
<div id="sheet"></div>
<script type="module">
  const EXPECTED = { animals: 50, home: 40, food: 30, transport: 25, nature: 20, morocco: 20, body: 15 };
  const load = name => fetch(`data/${name}.json`, { cache: "no-store" }).then(r => r.json());
  const [drawings, en, fr, ar] = await Promise.all(["drawings", "en", "fr", "ar"].map(load));
  const languages = { en, fr, ar };
  const errors = [], report = (id, problem) => errors.push(`${id}: ${problem}`);
  const steps = d => d.lines.map((_, i) =>
    `<svg viewBox="0 0 300 260">${d.lines.slice(0, i + 1).map(p => `<path d="${p}"/>`).join("")}</svg>`).join("");

  sheet.innerHTML = drawings.map(d =>
    `<div class="drawing" id="d-${d.id}"><b>${d.id}</b> ${Object.values(languages).map(l => `· <bdi>${l.drawings[d.id]?.answer}</bdi>`).join(" ")}
     <div class="steps">${steps(d)}</div></div>`).join("");

  for (const [category, count] of Object.entries(EXPECTED)) {
    const found = drawings.filter(d => d.category === category).length;
    if (found !== count) report(category, `${found} drawings instead of ${count}`);
  }
  if (new Set(drawings.map(d => d.id)).size !== drawings.length) report("ids", "some are repeated");

  for (const d of drawings) {
    if (d.lines.length !== 6) report(d.id, `${d.lines.length} lines instead of 6`);
    if (![1, 2, 3].includes(d.level)) report(d.id, "level must be 1, 2 or 3");
    document.querySelectorAll(`#d-${d.id} svg:last-child path`).forEach((path, i) => {
      const box = path.getBBox();
      if (path.getTotalLength() < 15) report(d.id, `line ${i + 1} is broken or too short`);
      if (box.x < 4 || box.y < 4 || box.x + box.width > 296 || box.y + box.height > 256)
        report(d.id, `line ${i + 1} leaves the page`);
    });
    for (const [name, texts] of Object.entries(languages)) {
      const t = texts.drawings[d.id];
      if (!t?.answer || !t.fact || t.guesses?.length !== 2) { report(d.id, `text missing in ${name}`); continue; }
      const word = t.answer.toLowerCase().split(" ").at(-1);
      if (t.guesses.some(g => g.toLowerCase().includes(word))) report(d.id, `a guess gives the answer away in ${name}`);
      if (t.fact.length > 110) report(d.id, `fact too long in ${name}`);
    }
  }
  const allKeys = new Set(Object.values(languages).flatMap(texts => Object.keys(texts.ui)));
  for (const [name, texts] of Object.entries(languages))
    for (const key of allKeys) if (!texts.ui[key]) report(`ui (${name})`, `"${key}" is missing`);
  summary.textContent = errors.length ? `${errors.length} problems` : `All ${drawings.length} drawings are correct`;
  document.getElementById("errors").textContent = errors.join("\n");
</script>
```

It can't see whether a drawing is good. You must look at each one yourself.

## Don't build

Bonus points for funny answers, drawing by the players, online play, accounts, ads, purchases or statistics.

## Done means

- `check.html` says "All 200 drawings are correct", and you have looked at every one of them.
- Give me a list of the facts you are least sure about, so I can check them.
- Full games work with 2, 3 and 4 teams, on a phone with touch and on a computer with the keyboard, with no errors in the console.
- These are checked by tests or by actually playing: the points for each line, right and wrong answers with 3 teams, nobody pressing, two teams pressing at almost the same time, a tie, the pause, changing the language in the middle of a game, and no repeated drawing until all have been seen.
- All the screen sizes listed above look right in real screenshots, in English, French and Arabic. French texts are longer and Arabic turns the layout, so check both carefully.
- You tell me how to run it locally (the JSON files need a small local server), open it on my phone and publish it for free on GitHub Pages.
