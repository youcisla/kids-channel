# Almost Got Me — original recurring cast

Character sheet: [characters_sheet.jpg](characters_sheet.jpg)
Rig source: [../lib/cast.js](../lib/cast.js)

Both characters are original designs built as deterministic Canvas 2D vector rigs for the
`doorlessai/explainer-video` engine. No existing cartoon character, costume, or silhouette was
copied. They are meant to recur across episodes with different jobs, settings, and story structures.

## Nora — the target

- **Role:** the viewer's stand-in. Adult everywoman; sharp, skeptical, never a fool.
- **Silhouette / design:** round amber face, dark plum bun with two gold hair pins, teal round
  glasses, teal zip coat, gold scarf, coral tote bag.
- **Palette:** skin `#F4B95B`, hair `#2B2238`, glasses `#1F8C88`, coat `#238A8E`, scarf `#F5B942`,
  tote `#FF5D47`, ink outline `#151226`.
- **Expressions in the rig:** `neutral`, `worried`, `skeptical`, `determined`, `relieved`, `shocked`.
- **Optional prop:** `pose.phone` (`"L"` / `"R"`) draws a phone in that hand.
- **Why she works:** warm, competent, expressive glasses; she can be scared by the trap, then
  solve it with a skeptical look and one clear action.

## Slick — the scammer

- **Role:** the recurring con artist, not tied to any real person, company, or brand.
- **Silhouette / design:** tall, lanky violet stick-figure with a springy torso, long rubbery arms,
  cream gloves, tiny coral bow tie, small gold star pin, and a cream "friendly" smile-mask tied
  with a red string. When the mask slips or comes off, his real half-lidded face shows.
- **Palette:** violet `#7A4CD8` / deep `#4D2C9C`, mask cream `#FFF1D8`, string red `#E5483B`,
  accents gold `#F5B942`, coral `#FF5D47`, sweat blue `#8FD3FF`.
- **Expressions / state:** `smooth` (mask on), `panic` (mask slipping, sweat, flailing),
  `busted` (mask off, deadpan).
- **Mask parameter:** `mask` 1 = mask on, 0 = mask off; intermediate values animate the mask sliding
  off his face. Arms can stretch with `pose.armLExtend` / `pose.armRExtend` for chase gags.
- **Why he works:** visually reads as "too smooth" before the reveal; the mask is a literal visual
  metaphor for the scam's friendly front, and it flips the tone from charm to panic in one frame.

## Style reference

The stick-figure styles available in the `explainer-video` repo are compiled in
[../reference/stick_figure_styles.jpg](../reference/stick_figure_styles.jpg):
Desktop Stickman Animation, Satire Punch Explainer, Deadpan Minimalist Stick Doodle,
Stick-Figure History Q&A, and Monochrome Stick-Figure Logic.
Almost Got Me borrows the repo's engine, not any of those styles' characters: the pilot uses a
bold editorial cartoon look (thick ink outlines, flat fills, halftone, paper/ink/coral/teal palette).
