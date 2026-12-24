---
name: luxury-game-design
description: Look, logo, motion and character rules for MIRAGE. Use for any visual, animation or sound work in this project.
---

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

## Decisions after Checkpoint 1

These come from the owner of the game and win over the original brief.

- No emblem may look like a square-and-compass or a geometric seal. The star is a shooting star.
- Keyboard keys are never written on the buttons. They are explained only in Rules.
- During a game, a team keeps the same round colored emblem as on Home, with its points beside it.
- Team colors are soft, and only fill the round emblem. Never fill large areas of the screen with them.
- Home stays light: teams, Play, Rules and Settings. The number of teams, the number of drawings and the level are in Settings.
