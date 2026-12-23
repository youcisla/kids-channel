# GATE A — V4 look options for Nora and Slick (23 Dec 2026)

Three original look options were generated with kie.ai **Nano Banana 3** (`nano-banana-3`, 2K, 3:4, JPEG) from the
reference `design/cast3d_sheet.jpg`. Live kie.ai pages were read before the first call: model page
`https://kie.ai/nano-banana-3` ("Commercial use", 4 credits / $0.02 at 1K, 6 credits / $0.03 at 2K) and
`https://kie.ai/pricing` (nano-banana-3 from $0.02/image) — matches the plan. Docs: `docs.kie.ai/market/google/nano-banana-3.md`.

Cost: 3 images x 6 credits = 18 credits (balance 818.5 -> 800.5), logged in `operations/costs.csv` (~$0.09).

| Option | File | Style | kie.ai task |
|---|---|---|---|
| A | `opt-a.jpg` | Soft sculpted 3D film look — plush matte materials, soft global illumination, warm key + cool rim light | 6cbc9c0ae91d7b8efaf058aacc97e421 |
| B | `opt-b.jpg` | Hand-painted gouache storybook 2D — dark ink outlines, brush texture, warm teal/amber palette | d1b176c03f5349f7207ed868d6bb1986 |
| C | `opt-c.jpg` | Modern cut-paper collage cartoon — layered bold shapes, soft drop shadows, paper grain | 73ddad3821d2bfd79030701d7088520c |

Board: `look_board.jpg`. Fixed traits kept in all three: Nora = dark bun + two gold pins, round teal glasses,
teal coat, yellow scarf. Slick = tall thin violet, head curl, cream smile mask with red string, coral bow tie.
Prompts (also in `tasks.json`): original designs only, no studio/artist names, no text asked for.

**Owner decision (GATE A): pick A, B or C.** After the pick: lock the sheets in `cast/v4/v1/`, then run the
model test (shot 4 and shot 11 with H3 / Wan 3.0 / Kling 4.0, under $4) and stop for the owner's choice.
Nothing is scheduled or published; publishing remains frozen until the owner types `APPROVED S1E0X`.
