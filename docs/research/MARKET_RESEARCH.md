# Tiny Encounters 2.0 — Market Research

**Channel:** Tiny Encounters 2.0 — original 2D animated educational adventures for children aged 4–8 (English)
**Pillars:** animals & dinosaurs · space & astronomy · science & everyday discoveries · machines/vehicles/engineering · nature/oceans
**Pilot topic:** "How Do Airplanes Fly?"
**Research date:** 2026-12-21 · **Structured data:** `research/market_data.json`

**Evidence labels used throughout**

- **VERIFIED** — observed directly on a page fetched on 2026-12-21 (URL given).
- **ESTIMATE** — third-party estimator or third-party data study (source, URL, date given); not a platform disclosure.
- **ANALYSIS** — inference/judgement by the researcher from the evidence above.
- **NOT FETCHED** — could not be retrieved; stated explicitly, never filled in with invented numbers.

> All view counts, subscriber counts and rankings are a 2026-12-21 snapshot and will drift.

---

## 0. Headline findings

1. **The pilot topic has proven long-run demand but is now crowded with look-alike newcomers.** The results that rank for "how do airplanes fly for kids" are led by old incumbents — SciShow Kids (1.78M views), Peekaboo Kidz (2.22M views), Brain Candy TV (17.1M views) and TED-Ed (2.60M views) — while recent small-channel "4 Forces of Flight for Kids" uploads almost all sit below 1,000 views. Across six topic queries, of 79 unique videos uploaded within the last 12 months, **61 (77%) had <1,000 views, 66 (84%) had <10,000, and only 9 (11%) reached 100,000+**. Of those 9, **8 are general-audience/adult explainers** (e.g., Atom & Light, Be Smart, ExhaustTV, Exploded Works); the only kids-positioned hit is PaPa TV's 10:32 vehicle-vocabulary compilation "Airplanes for Kids | Planes for Kids | Air Vehicles in English" (1.95M views, 344 days). (VERIFIED search + watch pages, §3)
2. **Two recent kids-channel exceptions show a path:** Woohoo Storytime ("How Do Airplanes Fly? (Maker Knows Why) | Fun Kids Science Song", 3:06, 50,549 views in 216 days) and Bobo's 100,000 Whys ("How Do Airplanes Fly? Jet Engine Explained for Kids!", 3:16, 52,308 views in 192 days). Both are compact ~3-minute episodes, character-led, and use a specific angle (a song / "inside a jet engine") rather than the generic "4 forces" lesson. (VERIFIED, §3)
3. **Long-form 4–8 min is the right core product; Shorts are a small discovery supplement.** AIR Media-Tech (18,000 channels, 2026-05-28) finds small Kids Entertainment channels that post long-form only have **63% more subscribers** than long+Shorts mixers at 100K–1M monthly views (60,100 vs 36,750 median); AIR's Shorts data finds a **1–5 Shorts/month sweet spot** for minimal long-form RPM impact; peer-reviewed STEM retention data (2026) finds videos **under 8 minutes** retain significantly better and **fixed channel intros hurt retention**. (ESTIMATE/study, §6)
4. **Kids content is structurally low-RPM.** AIR's 300-channel study (published 2026-10-01) reports Kids & Teens median long-form RPM of **$0.33 per 1,000 views** (P25–P75 $0.16–$0.88; *fewer than 10 kids channels in sample — AIR itself flags it as directional*) versus $2.30 all-niche and $10.22 for Education & Science. InfluencerMetric's calculator (2026-12-14) uses a **$0.60–$2.20 per 1,000 US kids/family band**. Made-for-kids videos cannot serve personalized ads and lose end screens, cards, comments and notification bell. Ad revenue must be modelled as volume-driven; licensing/brand revenue should be planned separately. (§7)
5. **Search-demand phrasing matters more than volume.** Autocomplete shows "how do airplanes fly for kids", "how do airplanes fly for preschoolers", "four forces of flight with paper airplanes / song" and brand-name modifiers ("storybots", "dr binocs", "magic school bus", "kiwico", "mystery doug"). Several natural English phrasings are dead ends: the SERP for "how does lift work for kids" is about **elevators**, "why do planes fly" serves long-haul aviation trivia, and "how do trains work" is polluted by simulation games. (§4, §5)

---

## 1. Method & limitations

### 1.1 What was actually fetched (2026-12-21, anonymous US-English session)

| What | How | Result |
|---|---|---|
| YouTube search results | `https://www.youtube.com/results?search_query=…&hl=en&gl=US` fetched with `fetch()`, `ytInitialData` JSON parsed for `videoRenderer` (videoId, title, channel, relative publish text, length, view text) | **Worked.** 6 relevance queries + 6 "this year"-filtered queries (+ week/month probes). Raw HTML/JSON saved in `research/_raw/q*_*.json`. |
| Exact publish date, view count, duration | 172 unique watch pages (`/watch?v=ID`) → `ytInitialPlayerResponse.microformat.playerMicroformatRenderer.publishDate` + `videoDetails.viewCount` / `lengthSeconds` | **Worked for 172/172.** Saved in `research/_raw/videos/*.json`. |
| Autocomplete | `https://suggestqueries.google.com/complete/search?client=firefox&ds=yt&hl=en&q=…` | **Worked** for 22 seeds. Saved in `_raw/autocomplete.json`, `_raw/autocomplete_extra.json`. |
| Channel scale & cadence | 22 channel pages (`/channel/UC…`) parsed for header `accessibilityLabel` ("X subscribers, Y videos") + RSS `feeds/videos.xml?channel_id=…` (last 15 uploads with exact publish timestamps and views) | **Worked for 22/22.** `_raw/channels_v2.json`. |
| Format mix (Shorts vs long) | Each of the 330 RSS uploads requested at `/shorts/<id>`: HTTP 200 = Short, 303 redirect to `/watch` = long-form | **Worked, 0 failures.** `_raw/channel_uploads_classified.json`. |
| Thumbnails | 8 thumbnails downloaded from `i.ytimg.com/vi/<id>/mqdefault.jpg` and visually inspected | **Worked.** `_raw/thumbs/`. |
| RPM / policy / academic sources | Direct fetch of AIR Media-Tech pages (4), InfluencerMetric, YouTube Help (2), FTC press release, Semantic Scholar API for 2 DOIs | **Worked**, except informs.org (HTTP 403 → abstract via Semantic Scholar API). `_raw/web/`. |
| Video captions (first-30-seconds narration) | Signed `timedtext` URL from playerResponse (`fmt=json3` and legacy variants) | **FAILED.** HTTP 200, 0-byte body for all 10 videos tried. First-seconds narration was **not observed**; hook evidence is from published studies only. |
| Google Trends | `trends.google.com/trends/api/explore` | **FAILED — HTTP 429 (Too Many Requests).** No Trends or external keyword-volume data is reported. |

### 1.2 Known limitations and caveats

- **Google Trends / keyword volume: NOT FETCHED.** Demand evidence is limited to autocomplete and observed YouTube search rankings.
- **"This year" filter quirk.** The filter code `EgIIBQ%253D%253D` worked for 5 of 6 topic queries; for "how do airplanes fly" YouTube returned pre-2026 videos. Every "recent" row is therefore flagged `withinYear` (age ≤ 366 days) in the JSON, and non-matching rows are excluded from recent-only statistics.
- **Sort-by-upload-date does not work here.** `sp=CAI%3D` (and double-encoded variants) returned results identical to relevance. Recency was obtained via filter codes instead: this week `EgIIAw%253D%253D`, this month `EgIIBA%253D%253D`, this year `EgIIBQ%253D%253D` (verified by probing returned publish dates).
- **Age and velocity are computed.** `ageDays = (2026-12-21 fetch time − publishDate)` and `viewsPerDay = views / ageDays` use exact microformat dates and exact `viewCount` from the watch page. Very young videos (<1 day) make velocity noisy — read them with the raw views and date.
- **Relative dates in search results** ("4y ago", "2mo ago") are recorded raw (`publishedRaw`) but the tables use exact watch-page dates.
- **Rankings are session/region-dependent.** Fetched anonymously with `hl=en&gl=US`; results can differ for logged-in or non-US sessions.
- **Shorts lockups** captured on search pages had titles but no view counts in the extracted metadata, so Shorts are reported as counts/titles only.
- **RSS covers only the last 15 uploads** per channel. Cadence and format mix are therefore "recent 15", not lifetime, and under-represent channels that post compilations or very frequently.
- **Subscriber/video counts** are YouTube's rounded header values (`"1.76 million subscribers, 614 videos"`).
- **"Learny Bird": NOT VERIFIED.** No channel of that name was found via YouTube channel search, YouTube video search, or web search on 2026-12-21. It is excluded from the landscape table.
- **StoryBots** has no resolvable standalone YouTube channel via channel search; Netflix Jr. (which lists StoryBots first in its channel description) is used as its YouTube home.
- **Thumbnail anomaly:** for video `P9Fo0R1PVJ0` (Bobo's 100,000 Whys, "How Do Airplanes Fly? Jet Engine Explained for Kids!") the thumbnail image served on 2026-12-21 showed an unrelated topic ("SAND → SUPERCHIP"); that thumbnail was not used as evidence.
- **AIR Media-Tech is a YouTube partner network** reporting its own partner channels' Studio data; its Kids & Teens niche has **fewer than 10 channels** in the sample and AIR marks it as directional. All RPM numbers are study outputs or estimates, not primary YouTube disclosures.
- **Secondary claims not used as load-bearing evidence:** web-search summaries also surfaced (a) a September 2025 Disney COPPA settlement, (b) an MTM Jr. Canada kids survey, and (c) specific FTC effective/compliance calendar dates. These were not verified from primary pages in this session and are excluded from the findings.

---

## 2. Landscape — 18 educational animation channels for kids / young audiences

All subscriber and video counts below are **VERIFIED** from YouTube channel page headers accessed 2026-12-21. "Last 15" = the channel's 15 most recent RSS uploads, classified as long-form (L) or Short (S) via the `/shorts/<id>` redirect test (**VERIFIED**); median views are of those 15 uploads only. "What makes it work" is **ANALYSIS** from the observed metadata, thumbnails and descriptions — not a claim of causal proof.

| # | Channel (URL) | Niche / style | Last 15 uploads: format mix & cadence | Scale (VERIFIED 2026-12-21) | What makes it work (ANALYSIS) |
|---|---|---|---|---|---|
| 1 | **SciShow Kids** — youtube.com/@SciShowKids | Host Jessi + robot-rat Squeaks; upbeat science explainers for young kids (2D/puppet/photo-collage) | 14 L / 1 S · 0.73/wk · RSS 2025-01-13→**2025-05-27 (dormant ~19 months)** · median 164K views | 1.76M subs · 614 videos | Trusted host + sidekick character; evergreen library keeps ranking ("How Airplanes Fly!", 4:30, 1.78M views, still #1 for the pilot query 4 years on, 1,201 views/day). |
| 2 | **Peekaboo Kidz (Dr. Binocs)** — youtube.com/@Peekaboo_Kidz | 2D cartoon science/general-knowledge show led by Dr. Binocs and friends | 15 L / 0 S · 2.0/wk · median gap 4.0 d · RSS 2026-10-30→2026-12-18 · median 501K views | 8M subs · 1.1K videos | Character franchise + high volume + bold thumbnail (Dr. Binocs + big yellow "HOW DOES AN AIRPLANE FLY?" text, inspected). Pilot video: 2.22M views (5:59, 2021). |
| 3 | **Smile and Learn – English** — youtube.com/@SmileandLearnEnglish | 2D animated curriculum-support videos (ages 3–12), songs | 14 L / 1 S · 3.04/wk · RSS 2026-11-23→12-21 · median 9.1K views | 2.45M subs · 1.8K videos | Multi-language network (FR 255K, ES 6.36M, IT 270K subs) + huge catalogue; recent English uploads earn modest views. |
| 4 | **Happy Learning English** — youtube.com/@HappyLearningENG | Animated school-curriculum videos (science, history, etc.) | 10 L / 5 S · 4.28/wk · RSS 2026-11-28→12-21 · median 291 views | 513K subs · 985 videos | Library/search coverage; recent uploads show very low views — age of library, not recent virality, carries the channel. |
| 5 | **Homeschool Pop** — youtube.com/@HomeschoolPop | Elementary learning by a real homeschool dad ("Daniel") | 15 L / 0 S · 1.25/wk · RSS 2026-09-17→12-04 · median 6.3K views | 1.78M subs · 533 videos | Personality/trust of a teacher figure; no Shorts tab; catalogue is the asset. |
| 6 | **Learn Bright** — youtube.com/@LearnBright | Lesson-style educational videos for kids (incl. ASL versions), curriculum topics | 15 L / 0 S in 3.9 days (≈25/wk burst) · RSS 2026-12-11→12-15 · median 1.1K views | 1.02M subs · 1.1K videos | Catalogue/SEO at scale — but the 3.9-day burst (largely "ASL Dinos A to Z") drew ~1–2.5K views per video: volume alone is not producing views. |
| 7 | **Crash Course Kids** — youtube.com/@crashcoursekids | Fast-paced animated STEM for grades 3–5 (from the Crash Course team) | 15 L / 0 S · ~0.03/wk · RSS spans 2016-03→2026-10 (archive) · median 152K, max 5.55M ("Matter Compilation") | 981K subs · 113 videos | Evergreen compilations accumulate views; channel is effectively archival. |
| 8 | **Netflix Jr. (StoryBots' YouTube home)** — youtube.com/@NetflixJr | Netflix kids' characters incl. StoryBots: songs, learning, play | 7 L / 8 S · 9.8/wk · RSS 2026-12-10→12-20 · median 77K views | 26.7M subs · 3.4K videos | Major IP + TV-size catalogue. StoryBots' 2019 "What Makes Airplanes Fly? Song" (2:33) still ranks #16 for the pilot query with 1.0M views. |
| 9 | **Numberblocks** — youtube.com/@numberblocks | BBC character-led math animation (blocks that count) | 8 L / 7 S · 9.8/wk · RSS 2026-12-11→12-21 · median 107K views | 15.8M subs · 2.8K videos | Character-led curriculum franchise + near-daily cadence mixing Shorts and long episodes. |
| 10 | **Alphablocks** — youtube.com/@officialalphablocks | Phonics/reading animation (letters as characters) | 11 L / 4 S · 4.67/wk · RSS 2026-11-29→12-20 · median 64K views | 4.27M subs · 2.1K videos | Same franchise playbook (learning + characters + songs). |
| 11 | **Octonauts** — youtube.com/@Octonauts | Preschool ocean-adventure animation (underwater science) | 9 L / 6 S · 8.35/wk · RSS 2026-12-08→12-20 · median 26K views | 2.12M subs · 2.0K videos | Franchise characters own the ocean pillar; many Shorts clips. |
| 12 | **Wild Kratts** — youtube.com/@WildKratts | PBS Kratt brothers: live-action + animation, animal "creature powers" | 15 L / 0 S · 0.78/wk · RSS 2026-06-26→10-30 · median 263K views | 3.05M subs · 1.2K videos | TV brand + compilations ("All Creature Rescues Part 1", 680K views). |
| 13 | **Kurzgesagt – In a Nutshell** — youtube.com/@kurzgesagt | Premium 2D motion-graphics explainers (general audience; older kids/teens+) | 6 L / 9 S · 1.75/wk · RSS 2026-10-20→12-15 · median 1.16M views | 25.9M subs · 407 videos | Distinctive art style and production quality — a craft benchmark, not a 4–8 competitor. |
| 14 | **Mystery Science (Mystery Doug)** — youtube.com/@MysterySci | K–5 science questions answered ("Is the Loch Ness Monster Real?"), teacher-facing | 15 L / 0 S · 0.42/wk · RSS 2026-03-30→11-16 · median 121K views | 1.05M subs · 278 videos | Kid-voiced questions as titles; teacher/homeschool distribution; no Shorts tab. |
| 15 | **It's AumSum Time** — youtube.com/@AumSum | 2D animated curiosity and "What if…" science for kids | 12 L / 3 S · 4.73/wk · RSS 2026-11-28→12-19 · median 12.7K views | 4.81M subs · 1.9K videos | High-volume curiosity hooks. Pilot-adjacent video "How does an Airplane Fly?" (10:13, 2021) has 382.6K views. |
| 16 | **Brain Candy TV** — youtube.com/@braincandytv | 3D animated early-learning + vehicles/engineering for preschoolers | 11 L / 4 S · ~0.09/wk (sporadic; median gap 77.5 days) · median 1.15M views | 1.39M subs · 95 videos | High-production evergreen vehicle content. **Best-performing kids video on the pilot topic: "How Do Airplanes Work?" (8:05, 2019) — 17.08M views (6,027/day).** |
| 17 | **TED-Ed** — youtube.com/@TEDEd | Animated explainers across all subjects (general/teen audience) | 15 L / 0 S · 1.75/wk · RSS 2026-10-22→12-17 · median 702K views | 23.1M subs · 2.4K videos | High-end animation; "How do airplanes actually fly?" (5:02, 2023) has 2.60M views (1,842/day). Competes on the same query with an older skew. |
| 18 | **Woohoo Storytime** — youtube.com/@WoohooStorytime | 3D animated stories / life lessons (Roys Bedoys) for young kids | 15 L / 0 S · 1.0/wk · RSS 2026-09-05→12-12 · median 412K views | 839K subs · 395 videos | Established story channel; its off-format science song "How Do Airplanes Fly? (Maker Knows Why)" (3:06, 2026-05-19) earned 50,549 views — one of only two recent kids-channel breakouts on the topic. |

**Also checked (short notes, not in table):** Free School (912K subs, 336 videos, long-only, RSS ends 2025-03-10 — dormant); Learning Junction (476K, 318 videos, ~0.25/wk, median 6.8K views); Kiddopedia (1.39M, 414 videos, ~0.08/wk, median 345K views — its "Guess the…" game format is its big winner at 1.53M); Kids Academy (1.37M, 1K videos, 8.2/wk with 6/15 Shorts, but recent median only 568 views).

**Unverified and excluded:** Learny Bird (no such YouTube channel could be found). StoryBots (no standalone channel resolved; covered via Netflix Jr.).

> **Do not copy** these channels' characters, scripts, visual identities or brand names. The table is for format/cadence benchmarks only.

---

## 3. "How do airplanes fly" — topic evidence

**How to read:** every row is a real video observed on a YouTube search results page on 2026-12-21, enriched with exact `publishDate`, `viewCount` and `lengthSeconds` from its watch page. `ageDays = 2026-12-21 − publishDate`; `views/day = views ÷ ageDays`. All 209 query-rows are in `market_data.json → topic_videos`.

### 3.1 Relevance-ranked results for "how do airplanes fly for kids" (top 20, VERIFIED)

| # | Title (truncated) | Channel | Video ID / URL | Published | Views | Duration | Age (days) | Views/day |
|---|---|---|---|---|---|---|---|---|
| 1 | How Airplanes Fly! \| Airplane Science \| SciShow Kids | SciShow Kids | `VLpSxHwfU04` · youtube.com/watch?v=VLpSxHwfU04 | 2022-11-28 | 1,782,583 | 4:30 | 1,483.8 | 1,201.4 |
| 2 | How Does An Airplane Fly? \| Evolution Of Planes \| Dr Binocs | Peekaboo Kidz | `aKNrX2d-who` · youtube.com/watch?v=aKNrX2d-who | 2021-11-19 | 2,222,824 | 5:59 | 1,858.2 | 1,196.2 |
| 3 | How do airplanes actually fly? – Raymond Adkins | TED-Ed | `p4VHMsIuPmk` · youtube.com/watch?v=p4VHMsIuPmk | 2023-02-09 | 2,598,752 | 5:02 | 1,411.1 | 1,841.7 |
| 4 | How Do Airplanes Work? \| Educational Video for Kids | Brain Candy TV | `UUBk_vmgRXY` · youtube.com/watch?v=UUBk_vmgRXY | 2019-03-19 | 17,079,493 | 8:05 | 2,833.6 | 6,027.4 |
| 5 | How Do Planes Fly? \| Best Learning Videos For Kids | Thinking Captain | `wFTHh-6jIT8` · youtube.com/watch?v=wFTHh-6jIT8 | 2017-04-21 | 422,985 | 2:14 | 3,530.9 | 119.8 |
| 6 | How Airplanes Fly: A Guide for Kids | Knowledge Academy | `gJn3AjV0JNA` · youtube.com/watch?v=gJn3AjV0JNA | 2025-01-09 | 7,117 | 5:31 | 710.7 | 10.0 |
| 7 | How airplanes fly for kids. Construction game: AIRPLANE | Mizyaka Dizyaka ENG | `ABhgenHCxGA` · youtube.com/watch?v=ABhgenHCxGA | 2018-05-17 | 2,075,578 | 9:36 | 3,140.0 | 661.0 |
| 8 | How does an Airplane Fly? + more videos #aumsum | It's AumSum Time | `nKKjItiSBDQ` · youtube.com/watch?v=nKKjItiSBDQ | 2021-05-27 | 382,589 | 10:13 | 2,034.2 | 188.1 |
| 9 | How Airplanes Work: A Simple Explanation for Beginners | Science ABC | `g9oVFRG1PGQ` · youtube.com/watch?v=g9oVFRG1PGQ | 2025-04-16 | 130,194 | 4:08 | 614.3 | 211.9 |
| 10 | How Do Airplanes Fly? | minutephysics | `Gg0TXNXgz-w` · youtube.com/watch?v=Gg0TXNXgz-w | 2015-04-08 | 2,493,484 | 3:11 | 4,275.1 | 583.3 |
| 11 | How do Airplanes fly? | Sabin Civil Engineering | `F077WDnB8P8` · youtube.com/watch?v=F077WDnB8P8 | 2018-10-31 | 6,854,100 | 8:16 | 2,973.0 | 2,305.4 |
| 12 | How Do Airplanes Fly? \| Aerospace/Aeronautical Engineering Basics | SYG DESIGNWORKS | `ojHFu3R_JM0` · youtube.com/watch?v=ojHFu3R_JM0 | 2024-01-12 | 596,963 | 22:27 | 1,074.2 | 555.7 |
| 13 | How Do Airplanes Fly? ✈️ The Four Forces of Flight Explained! | Tender Intellects | `kF2y3o_Sn7Y` · youtube.com/watch?v=kF2y3o_Sn7Y | 2025-08-07 | 2,352 | 2:50 | 500.9 | 4.7 |
| 14 | Airplanes for Kids \| Planes for Kids \| Air Vehicles in English | PaPa TV | `igy69wC_z5o` · youtube.com/watch?v=igy69wC_z5o | 2026-01-11 | 1,948,049 | 10:32 | 344.3 | 5,658.7 |
| 15 | Aerodynamics \| How airplanes fly? Science for Kids | Little School | `1999EUgwM3w` · youtube.com/watch?v=1999EUgwM3w | 2025-02-25 | 31,751 | 3:55 | 664.3 | 47.8 |
| 16 | What Makes Airplanes Fly? Song ✈️ Ask the StoryBots | Netflix Jr. | `6V0WeETNIFY` · youtube.com/watch?v=6V0WeETNIFY | 2019-10-20 | 1,001,358 | 2:33 | 2,619.1 | 382.3 |
| 17 | How Do Airplanes Fly? \| Taking Flight \| Full Episode | The Magic School Bus | `THKtKuKJwvk` · youtube.com/watch?v=THKtKuKJwvk | 2025-04-29 | 398,085 | 24:56 | 601.2 | 662.2 |
| 18 | How Do Airplanes Fly? ✈️ 4 Forces Explained for Kids | HowCome | `XWUbGaTDaAA` · youtube.com/watch?v=XWUbGaTDaAA | 2026-10-04 | 670 | 2:06 | 77.9 | 8.6 |
| 19 | How Airplanes Fly, Explained in 30 Seconds | LuxPlanes | `uyxPY58ZTjo` · youtube.com/watch?v=uyxPY58ZTjo | 2024-04-08 | 5,181,286 | 0:24 | 987.2 | 5,248.3 |
| 20 | How a Plane Works (3D Animation) | Exploded Works | `1Qd-YJCxMP4` · youtube.com/watch?v=1Qd-YJCxMP4 | 2026-10-13 | 800,094 | 10:27 | 69.0 | 11,597.2 |

**What this page shows (ANALYSIS):** the first 12 results are 2015–2025 videos; the *only* fresh entrant in the top 20 is a general-audience 3D animation (Exploded Works). Every kids-positioned 2026 upload on the page has <1,000 views (#18 HowCome: 670).

### 3.2 Other core queries (top relevance rows, VERIFIED)

**"why do planes fly"** — intent is mixed adult/aviation; kids result is Peekaboo only:

| Title | Channel | Video ID | Published | Views | Duration | Age (d) | Views/day |
|---|---|---|---|---|---|---|---|
| How do airplanes actually fly? – Raymond Adkins | TED-Ed | `p4VHMsIuPmk` | 2023-02-09 | 2,598,752 | 5:02 | 1,411.1 | 1,841.7 |
| How Do Airplanes Fly? | minutephysics | `Gg0TXNXgz-w` | 2015-04-08 | 2,493,484 | 3:11 | 4,275.1 | 583.3 |
| How Does An Airplane Fly? \| Dr Binocs | Peekaboo Kidz | `aKNrX2d-who` | 2021-11-19 | 2,222,824 | 5:59 | 1,858.2 | 1,196.2 |
| How Planes Fly \| Krzysztof Fidkowski | Michigan Engineering | `aa2kBZAoXg0` | 2015-11-13 | 119,082 | 31:27 | 4,056.0 | 29.4 |
| How Do Airplanes Fly? \| Neil deGrasse Tyson Explains | StarTalk | `VhReoAJZzpE` | 2022-12-13 | 849,094 | 20:42 | 1,468.8 | 578.1 |
| How Airplane Wings REALLY Generate Lift | Math and Science | `CT5oMBN5W5M` | 2025-03-15 | 2,061,417 | 57:24 | 646.2 | 3,190.2 |

**"four forces of flight for kids"** — school-lesson intent; the best recent kids video has 722 views:

| Title | Channel | Video ID | Published | Views | Duration | Age (d) | Views/day |
|---|---|---|---|---|---|---|---|
| The Four Forces of Flight: Lift, Weight, Thrust, and Drag | The Digital Classroom Experience | `S9D_5FOjrkU` | 2025-04-15 | 20,039 | 3:08 | 615.1 | 32.6 |
| The Four Forces of Flight (How Things Fly Demonstration) | Smithsonian National Air & Space Museum | `zKSNudPl9UI` | 2020-09-10 | 157,736 | 5:03 | 2,293.2 | 68.8 |
| Ep. 5: How Airplanes Fly \| The Four Forces of FLIGHT! | FLY8MA.com Flight Training | `iMaf0gG8yNc` | 2016-06-09 | 317,334 | 5:36 | 3,846.8 | 82.5 |
| How Do Airplanes Fly? ✈️ The Four Forces of Flight Explained! | Tender Intellects | `kF2y3o_Sn7Y` | 2025-08-07 | 2,352 | 2:50 | 500.9 | 4.7 |
| How Airplanes Fly! \| Airplane Science | SciShow Kids | `VLpSxHwfU04` | 2022-11-28 | 1,782,583 | 4:30 | 1,483.8 | 1,201.4 |
| How Do Airplanes Fly? The 4 Forces of Flight for Kids | Alex Teaches Kids | `ui3duBNm9e0` | 2026-10-15 | 722 | 5:09 | 67.4 | 10.7 |

**"how do birds fly for kids"** — Peekaboo + SciShow Kids evergreen; recent newcomer cluster, mostly <1K views:

| Title | Channel | Video ID | Published | Views | Duration | Age (d) | Views/day |
|---|---|---|---|---|---|---|---|
| How Birds Fly? – The Dr. Binocs Show | Peekaboo Kidz | `cgO07y9JIIE` | 2018-08-24 | 1,125,109 | 5:04 | 3,041.2 | 370.0 |
| The Amazing Science of How Birds Fly \| Wytham Woods | University of Oxford | `Zz-UwbLMoCY` | 2022-01-12 | 61,024 | 3:57 | 1,804.1 | 33.8 |
| How Do Birds Fly? | thependulumswing | `3So7OMwNgy8` | 2012-10-17 | 796,576 | 2:29 | 5,177.7 | 153.8 |
| How Do Animal Wings Work? \| The Science of Flight | SciShow Kids | `4Bp4MgmT0Co` | 2022-12-05 | 142,732 | 4:48 | 1,476.8 | 96.7 |
| How Bird Wings Work (Compared to Airplane Wings) | SmarterEveryDay | `4jKokxPRtck` | 2012-10-06 | 1,331,315 | 4:00 | 5,189.1 | 256.6 |
| How Do Birds Fly? 🐦✨ Fun Kids Learning Video | Astro Player | `GGRRUorwipc` | 2025-03-15 | 1,685 | 2:33 | 646.2 | 2.6 |

**"how do rockets work for kids"** — older incumbents + one recent kids success (Little Minds, 17.4K):

| Title | Channel | Video ID | Published | Views | Duration | Age (d) | Views/day |
|---|---|---|---|---|---|---|---|
| How Do Rockets Work? | KiwiCo | `cMDCZWTSZvc` | 2020-06-21 | 237,645 | 3:07 | 2,373.6 | 100.1 |
| How Does A ROCKET FLY \| Dr Binocs | Peekaboo Kidz | `9g0FehS0H1E` | 2020-01-31 | 1,903,628 | 6:13 | 2,516.2 | 756.5 |
| How Rockets Work? Basic Explanation for Kids | Kids Academy | `QCj66nGiKpU` | 2025-05-12 | 107,852 | 3:10 | 588.0 | 183.4 |
| How Do Rockets Fly? \| Let's Explore Mars! | SciShow Kids | `Lti6a_YYQl0` | 2021-07-12 | 854,208 | 4:59 | 1,987.8 | 429.7 |
| Rockets 101 | National Geographic | `1yBwWLunlOM` | 2019-07-12 | 6,250,469 | 5:32 | 2,719.2 | 2,298.6 |
| Rocket Launch & Space Explained! \| How Rockets Work for Kids | Little Minds | `sy-nI4y-eaU` | 2026-10-21 | 17,394 | 4:10 | 61.0 | 285.2 |
| Big Construction: space rocket. Cartoons for kids | KidsFirstTV | `2R8V68viXqk` | 2014-11-19 | 12,646,324 | 2:59 | 4,415.4 | 2,864.1 |
| Rocket Science: How Rockets Work – A Short and Basic Explanation | Science ABC | `jI-HeXhsUIg` | 2018-10-04 | 1,289,012 | 6:06 | 3,000.4 | 429.6 |

**"how does lift work for kids" — keyword trap (VERIFIED).** Of the top 12 results, **10 are about elevators** (Maddie's Do You Know? 72K; REDMON 160K; CBeebies 118K; Jared Owen "How does an Elevator work?" 8.04M; curiouscub; Curious Friends; EMecha3D 973K; Mini Mikey TV; Learn with Miral; Pebbles Kids Learning). Only #6 Veritasium "How Does A Wing Actually Work?" (1.67M, 2012) and #9 TED-Ed (2.60M) are about flight. **Do not optimize a video for this phrase.**

### 3.3 Recent topic uploads (≤12 months) ranked by velocity across the six queries (VERIFIED; "this year" filter + `withinYear` flag)

| Published | Title (truncated) | Channel | Views | Duration | Age (d) | Views/day | Audience fit for 4–8 |
|---|---|---|---|---|---|---|---|
| 2026-12-03 | How Do Planes Really Fly? The Famous Explanation Is Wrong | Atom & Light | 677,985 | 5:20 | 17.6 | 38,442.4 | General/adult |
| 2026-11-12 | The Most Misunderstood Idea in Flight | Be Smart | 871,250 | 18:15 | 39.0 | 22,311.2 | General/adult |
| 2026-10-13 | How a Plane Works (3D Animation) | Exploded Works | 800,094 | 10:27 | 69.0 | 11,597.2 | General |
| 2026-06-23 | Why Do Planes Fly Across the Atlantic at Night? | The Ordinary Mystery | 1,833,612 | 11:07 | 181.0 | 10,131.0 | General/adult |
| 2026-04-12 | Why Airlines Don't Fly Higher Than 40,000 Feet? | Simple Things - Surprising Histories | 1,582,800 | 5:25 | 253.0 | 6,255.8 | General/adult |
| 2026-01-11 | Airplanes for Kids \| Planes for Kids \| Air Vehicles in English | PaPa TV | 1,948,049 | 10:32 | 344.3 | 5,658.7 | Kids (vocabulary/compilation) |
| 2026-02-24 | How Does a 500-Ton Airplane Stay Airborne? | ExhaustTV | 1,330,298 | 11:44 | 299.9 | 4,436.3 | General/adult |
| 2026-04-10 | The Most Common Questions About Airplanes | ExhaustTV | 839,645 | 34:41 | 255.0 | 3,292.7 | General/adult |
| 2026-06-19 | How High Can Birds Fly? | MinuteEarth | 440,719 | 6:54 | 185.1 | 2,381.3 | Family (not "for kids"-positioned) |
| 2026-10-21 | Rocket Launch & Space Explained! \| How Rockets Work for Kids | Little Minds | 17,394 | 4:10 | 61.0 | 285.2 | **Kids 4–8** |
| 2026-06-12 | How Do Airplanes Fly? Jet Engine Explained for Kids! ✈️ | Bobo's 100,000 Whys | 52,308 | 3:16 | 191.6 | 273.0 | **Kids 4–8** |
| 2026-05-19 | How Do Airplanes Fly? (Maker Knows Why) \| Fun Kids Science Song | Woohoo Storytime | 50,549 | 3:06 | 216.0 | 234.0 | **Kids 4–8** |
| 2026-08-15 | 🚀 How a Rocket Launch Works \| Science for Kids | KidSquad | 12,141 | 5:32 | 128.2 | 94.7 | **Kids 4–8** |
| 2026-03-04 | How Do Airplanes Fly? \| Science for Kids | The Magic School Bus | 19,015 | 4:00 | 292.1 | 65.1 | Kids (brand) |
| 2026-10-15 | How Do Airplanes Fly? The 4 Forces of Flight for Kids | Alex Teaches Kids | 722 | 5:09 | 67.4 | 10.7 | Kids 4–8 (templated) |
| 2026-10-04 | How Do Airplanes Fly? ✈️ 4 Forces Explained for Kids | HowCome | 670 | 2:06 | 77.9 | 8.6 | Kids 4–8 (templated) |
| 2026-09-24 | Four Forces of Flight ✈️ \| How Do Airplanes Fly? \| Airplane Song | Sky Pals | 365 | 3:19 | 88.0 | 4.1 | Kids 4–8 (templated) |
| 2026-11-10 | How Do Airplanes Fly? Thrust, Lift and the Four Forces Explained | PlayOwl | 209 | 5:25 | 41.0 | 5.1 | Kids 4–8 (templated) |
| 2026-12-17 | How Do Airplanes Fly? \| Technology for Kids | Orbi Learns | 25 | 3:59 | 4.0 | 6.2 | Kids 4–8 (templated) |
| 2026-12-19 | How Do Airplanes Fly? The 4 Forces of Flight for Kids | Babtown Academy | 1 | 6:00 | 1.8 | 0.5 | Kids 4–8 (templated) |

### 3.4 The look-alike "4 Forces of Flight for Kids" cluster (VERIFIED — this is the competitive wall)

Recent small channels publishing near-identical titles within the last ~3 months, with their 2026-12-21 results:

| Channel | Title (truncated) | Published | Views | Duration |
|---|---|---|---|---|
| Alex Teaches Kids | How Do Airplanes Fly? The 4 Forces of Flight for Kids | 2026-10-15 | 722 | 5:09 |
| HowCome | How Do Airplanes Fly? ✈️ 4 Forces Explained for Kids | 2026-10-04 | 670 | 2:06 |
| Sky Pals | What Makes an Airplane Fly? \| The 4 Forces of Flight for Kids | 2026-10-01 | 516 | 5:57 |
| Sky Pals | Four Forces of Flight ✈️ \| How Do Airplanes Fly? \| Airplane Song | 2026-09-24 | 365 | 3:19 |
| PlayOwl | How Do Airplanes Fly? Thrust, Lift and the Four Forces Explained | 2026-11-10 | 209 | 5:25 |
| WonderHat | How Do Airplanes Fly? The 4 Forces of Flight for Kids ✈️ | 2026-11 | 89 | 2:59 |
| Confident & Curious Kids | How do airplanes fly \| Four forces of flight | 2026-12-05 | 64 | 6:01 |
| Orbi Learns | How Do Airplanes Fly? \| Technology for Kids | 2026-12-17 | 25 | 3:59 |
| Curious Coyote | The Four Forces of Flight \| Grade 5 Science | 2026-12-18 | 19 | 5:25 |
| NewtonKids | How Do Airplanes Fly? ✈️ The 4 Forces of Flight Explained | 2026-12-08 | 13 | 2:59 |
| Morilo Adventures | How Do Airplanes Fly? Lift, Thrust, Drag & Weight | 2026-12-16 | 4 | 6:01 |
| Babtown Academy | How Do Airplanes Fly? The Four Forces of Flight for Kids | 2026-12-19 | 1 | 6:00 |

**ANALYSIS:** this is the default template a new channel would be tempted to copy, and on the current snapshot it is not getting impressions/clicks. A new entrant needs a visibly different promise (a character, a story, a specific question or a song), not another "4 Forces for Kids" lesson.

### 3.5 Aggregate topic statistics (computed from 165 unique videos collected across all queries)

- **Recent supply (within-year filtered queries, 6 queries):** 79 unique videos from **75 distinct channels**; **61 (77%) < 1,000 views; 66 (84%) < 10,000; 18 ≥ 10,000; 9 ≥ 100,000 (11%)**. Median duration **230 s (≈3:50)**.
- **Per query (this-year, within-year rows):** "how do airplanes fly for kids" n=12, 9 <1K; "how do rockets work for kids" n=20, 18 <1K; "how do birds fly for kids" n=19, 16 <1K; "four forces of flight for kids" n=20, 18 <1K.
- **Duration vs median velocity (all 165 unique videos, mixes old and new):** ≤65 s: n=7, median 5 views/day · 66–240 s: n=70, median 4.7 · **241–480 s (4–8 min): n=54, median 66.3** · 481–600 s (8–10 min): n=8, median 9.9 · >600 s: n=26, median 3,190 (driven by Veritasium, Animagraffs, Nat Geo, BBC, etc. — general/adult channels).
- **Kids-brand incumbents' winning lengths on the topic:** 4:30 (SciShow Kids), 5:59 (Peekaboo), 8:05 (Brain Candy TV), 5:02 (TED-Ed), 4:59 (SciShow rockets), 3:07 (KiwiCo), 5:04 (Peekaboo birds), 3:16/3:06 (the two recent kids breakouts).

---

## 4. Search demand signals

### 4.1 YouTube autocomplete (VERIFIED, fetched 2026-12-21; `client=firefox&ds=yt&hl=en`)

| Seed | Suggestions returned (in order) |
|---|---|
| how do airplanes fly for kids | how do airplanes fly for kids |
| airplane for kids | airplane for kids · airplane for kids drawing |
| why do planes fly | why do planes fly · why do planes fly over the atlantic at night · why do planes fly over the north pole · why do planes fly so high · why do planes fly in an arc · why do planes fly at night · why do planes fly a curve · why do planes fly at 35000 feet |
| four forces of flight | four forces of flight · four forces of flight explained · four forces of flight grade 6 · four forces of flight with paper airplanes · four forces of flight song · 4 forces of flight explained · flight insight four forces of flight · nasa four forces of flight |
| how do rockets work | how do rockets work · how do rockets work in space · how do rockets work in a vacuum · how do rockets work newton's third law · how do rockets work kiwico · how do rockets work in space if there is no air · how do rockets work in war thunder · how does rocket work in hindi · how do space shuttles work · how do strobe rockets work |
| why is the sky blue | why is the sky blue · why is the sky blue mystery doug · why is the sky blue neil degrasse tyson · why is the sky blue for kids · why is the sky blue class 10 · why is the sky blue storybots · why is the sky blue but space is black · why is the sky blue and sunsets red · why is the sky blue nick cope · why is the sky blue song |
| dinosaur facts for kids | dinosaur facts for kids · dinosaur facts for kids-brachiosaurus · dinosaur facts for kids-stegosaurus |
| space for kids | space for kids · space for kids video |
| how do trains work | how do trains work · how do trains work satisfactory · how do trains work in factorio · how do trains work in theotown · how do trains work in create mod · how do trains work uk · how do trains work in japan · how do trains work in mini cities roblox · how do trains work in surviving mars · how do trains work in italy |
| why do boats float | why do boats float · why do boats float rings of power · why do boats float in water · why does boat float on water · why do ships float · why do ships float on water · why does ship float on water · why do metal boats float · curious george why do boats float · why do cruise ships float |

**Additional seeds fetched (VERIFIED):**

| Seed | Suggestions (top) |
|---|---|
| how do airplanes fly | how do airplanes fly · how do airplanes fly **for kids** · how do airplanes fly **storybots** · how do airplanes fly bernoulli principle · how do airplanes fly **magic school bus** · how do airplanes fly at night · how do airplanes fly **dr binocs** · how do airplanes fly animation · how do airplanes fly minutephysics · how do airplanes fly paper |
| how do airplanes fly for kindergarten | how do airplanes fly for kids · **how do airplanes fly for preschoolers** |
| how do birds fly | how do birds fly · … long distances · **for kids** · … class 3 · … answer · … across the ocean · … in the air · … **song** · … together · … in the sky |
| how does a rocket work | how does a rocket work · … in space · … in a vacuum · … engine · … launcher · … ship · … **water rocket** · … firework rocket |
| dinosaurs for kids | dinosaurs for kids · 🦖🦕 variants incl. **song**, **shorts**, toys, movie, story |
| solar system for kids | solar system for kids · solar system for kids video · project · drawing |
| ocean animals for kids | ocean animals for kids |
| how does a plane fly for kids / how do engines work for kids / how do submarines work for kids / why do planes fly for kids | *(no suggestions returned; note "how does a rocket work" — with "a" — returned 10 suggestions, listed above)* |

**ANALYSIS of autocomplete:**

- **Good kid-intent phrasings:** "how do airplanes fly for kids", "how do airplanes fly for preschoolers", "how do birds fly for kids", "why is the sky blue for kids", "dinosaur facts for kids – [species]", "how do rockets work [kiwico]" (brand = kids demand), "four forces of flight with paper airplanes / song".
- **Brand-modified demand:** "storybots", "magic school bus", "dr binocs", "mystery doug", "kiwico", "curious george", "neil degrasse tyson", "nick cope" — parents/children search by the creator or show name. Building a recognisable brand/series name is itself a demand asset.
- **Phrasings to avoid for kids' flight content:** "why do planes fly" (Atlantic/north pole/cruise altitude trivia), "how does lift work for kids" (elevator SERP — §3.2), "how do trains work" (game queries dominate; use a child-qualified variant instead), "why do boats float" (TV-show noise "rings of power", plus "ships"/"metal boats" variants).
- **Song / paper-airplane / water-rocket modifiers** indicate hands-on and musical formats are searched.

### 4.2 Google Trends / keyword volume

**NOT FETCHED.** The Google Trends API endpoint returned **HTTP 429 (Too Many Requests)** on 2026-12-21. No external monthly-search-volume numbers are reported in this document. (Any keyword volume figure elsewhere should be treated as unverified until retrieved from a source you can open.)

---

## 5. Competition assessment per pillar

Crowdedness is judged from the observed topic data and channel landscape (ANALYSIS unless marked VERIFIED).

| Pillar | Crowdedness | Typical formats (observed) | Gaps / opportunities for a small original channel |
|---|---|---|---|
| **Animals & dinosaurs** | **High** — Wild Kratts (3.05M subs; 263K median views on last 15), Octonauts (2.12M; ocean), Kiddopedia (1.39M; "Guess the…" games median 345K), Netflix Jr./StoryBots, Learn Bright "ASL Dinos A to Z" (≈1–2.5K views/upload despite ~25 uploads/wk). Autocomplete: species-level queries (brachiosaurus, stegosaurus), songs, shorts. | TV-style adventure animation (Octonauts), live-action+animation (Wild Kratts), guessing games (Kiddopedia), compilation episodes, classroom lessons (Learn Bright), nursery songs. | Species-specific question titles ("Why does a brachiosaurus have such a long neck?") instead of generic "dinosaur facts"; original 2D characters + songs (autocomplete shows "song" demand) — avoid imitating TV wildlife footage brands. Shorts-friendly single-fact hooks per species. |
| **Space & astronomy** | **High and crowding fast** — rockets query: 18 of 20 this-year results <1K views; incumbents Peekaboo (1.90M), SciShow Kids (854K), Nat Geo (6.25M), KidsFirstTV (12.6M); recent kids winner Little Minds 17.4K (61 d, 4:10, 285/day). | 3–6 min animated explainers; rocket-launch songs; 3D Pixar-style thumbnails (Little Minds thumbnail inspected: two kids + rocket + "How Do Rockets Fly Into Space?" + "BLAST OFF!" + feature badges). | Question-led space physics ("How do rockets work in space if there is no air?" is an autocomplete phrase); 4–6 min story format; Shorts showing one "wow" launch/thrust demo linked to the full episode. |
| **Science & everyday discoveries** | **Highest volume** — SciShow Kids (1.76M; dormant since 2025-05), AumSum (4.81M; 4.7/wk; median 12.7K), Mystery Science (1.05M; 0.42/wk; median 121K), TED-Ed/Kurzgessagt at the premium end, plus dozens of small "why" channels. | 4–6 min animated "why/how" explainers; songs (StoryBots 1.0M on the airplane song); classroom lessons; Shorts. | "Why is the sky blue"-type everyday questions have brand-level demand (autocomplete) but are evergreen and saturated; win long-tail question variants and a recurring original character. SciShow Kids' dormancy leaves a trusted-host gap, not an empty topic. |
| **Machines / vehicles / engineering** | **Medium–High but least settled** — Brain Candy TV (17.1M on its airplane video, but sporadic ~0.09/wk), PaPa TV (1.95M on a 10:32 vehicle-vocabulary video), Exploded Works (800K, 10:27, 3D animation), Woohoo (50.5K) and Bobo's (52.3K) are the only recent kids successes; the templated "4 Forces" cluster is failing (<1K). SciShow Kids (dormant) and Brain Candy TV (sporadic) are not defending the space actively. | 3–10 min vehicle explainers; vocabulary/compilation videos (PaPa TV collage thumbnail inspected); 3D animation for general audiences; songs. | **Best pilot pillar.** Own "how does X work / how does X fly" for 4–8 with a named character and a concrete story device (Bobo's "inside a jet engine: Suck, Squeeze, Bang, Blow"; Woohoo's "Maker Knows Why" song). Target 4:30–6:30 min, not 8–10 min. Avoid the generic 4-forces title. |
| **Nature / oceans** | **Medium** — Octonauts (2.12M; 8.35/wk incl. Shorts) owns preschool ocean adventure; Wild Kratts for animals; Free School (912K) dormant since 2025-03; "ocean animals for kids" returns only 1 autocomplete suggestion; "why do boats float" has Curious George brand noise + ship variants. | Narrative preschool adventure (Octonauts), compilations, classroom lessons, Shorts clips. | Real-science "why" questions on water/floating/ocean bodies ("Why do giant metal boats float?", "How do fish breathe underwater?") in 4–6 min narrative episodes; pair with a sink/float Shorts series. |

---

## 6. Shorts vs long-form evidence for kids' educational content

### 6.1 Observed on YouTube today (VERIFIED)

- **Search pages include Shorts shelves for some topic queries (VERIFIED counts of Shorts lockups on the fetched pages).** Relevance pages: "why do planes fly" 25; "how do birds fly for kids" 25; "how do airplanes fly" 25; "how do airplanes fly for kids" 0; "how does lift work for kids" 0; "four forces of flight for kids" 0; "how do rockets work for kids" 0. "This year"-filtered pages: "how do birds fly for kids" 20; "how do airplanes fly" 5; others 0. Shorts titles on the flight queries are general/curiosity-style ("Why do airplanes fly?", "How Do Planes Fly? Lift Explained Simply", "How Airplanes Fly, Explained in 30 Seconds", "How Do Birds Fly? 🐦 Berry Explains!"). View counts were not present in the extracted Shorts lockups.
- **Format mix of the last 15 uploads per channel** (`/shorts/<id>` redirect classification, 330/330 classified):

| Channel | Long-form / Shorts (last 15) | Uploads per week (recent) | Notes |
|---|---|---|---|
| Netflix Jr. | 7 / 8 | 9.8 | IP clips + episodes |
| Numberblocks | 8 / 7 | 9.8 | Near-daily mix |
| Octonauts | 9 / 6 | 8.35 | Clips + episodes |
| Kids Academy | 9 / 6 | 8.2 | Clips + lessons |
| Happy Learning English | 10 / 5 | 4.28 | Mix |
| Alphablocks | 11 / 4 | 4.67 | Mix |
| It's AumSum Time | 12 / 3 | 4.73 | Mostly long |
| Kurzgesagt | 6 / 9 | 1.75 | Mostly Shorts in this window |
| Brain Candy TV | 11 / 4 | 0.09 | Sporadic |
| Smile and Learn – English | 14 / 1 | 3.04 | Mostly long |
| SciShow Kids | 14 / 1 | 0.73 (ended 2025-05) | Dormant |
| **Peekaboo Kidz** | **15 / 0** | 2.0 | Long-only |
| **Homeschool Pop** | **15 / 0** | 1.25 | Long-only |
| **Learn Bright** | **15 / 0** | ≈25 (burst) | Long-only |
| **Wild Kratts** | **15 / 0** | 0.78 | Long-only |
| **Mystery Science (Mystery Doug)** | **15 / 0** | 0.42 | Long-only |
| **TED-Ed** | **15 / 0** | 1.75 | Long-only (in this window) |
| **Woohoo Storytime** | **15 / 0** | 1.0 | Long-only (stories) |
| **Crash Course Kids / Free School / Learning Junction / Kiddopedia** | **15 / 0** | ≤0.25 | Archive/occasional |

  Pattern: character/curriculum franchises (Numberblocks, Alphablocks, Octonauts, Netflix Jr.) split long + Shorts; explainer/lesson channels (Peekaboo, TED-Ed, Mystery Science, Homeschool Pop, Woohoo) publish long-form only in this window.

### 6.2 Published data and studies (ESTIMATE / study — not platform disclosures)

| Source (date) | What it says | Type |
|---|---|---|
| AIR Media-Tech, *Do YouTube Shorts help your long-form videos? Data from 18,000 channels* (2026-05-28) | Kids Entertainment **small** channels: long-form-only has **63% more subscribers** at small scale (100K–1M monthly views: 60,100 vs 36,750 median). Gap disappears at 10M+ monthly views (1,440,000 both); long-only slightly ahead at 50M–100M (4,185,000 vs 4,045,000). Recommendation for small Kids Entertainment: **long-only**; Education: long+Short mix. | Study (first-party data, 18,000 channels, Mar 2025–Mar 2026 snapshot) |
| AIR Media-Tech, *YouTube Shorts RPM vs Long-Form* (2026-09-16) | Kids & Teens Shorts have a **45.7% monetized playback rate vs 12.1% for long-form**; large Kids & Teens need **~2,156 Shorts views to match 1,000 long-form views** (best ratio except Music); **sweet spot 1–5 Shorts/month**; at 21+ Shorts/month in large kids channels Shorts revenue share reaches 41%. Median Shorts RPM $0.07–$0.20 per 1,000 views in most niches; US-heavy ~$0.33. | Study (274 channels) |
| AIR Media-Tech, *How many videos per month maximize your YouTube RPM?* (2026-07-14) | Kids & Teens large channels: total revenue peaks at **16+ videos/month** ($7,575 median); medium Kids & Teens: peaks at **9–15/month** ($1,472 median) and revenue falls at 16+. | Study (282 channels) |
| AIR Media-Tech kids case study (2026-04-23) | One 7.55M-sub kids channel cut long-form uploads 47.6% (21→11) and raised Shorts 130% (10→23) in a quarter → views +5.5%, **revenue +33.6%**. | Single-channel case study |
| García-Martínez et al., *Int. J. of Science Education, Part B* (online 2026-02-04) | 124 STEM videos (2019–2025, one Spanish-speaking channel): **videos under 8 minutes retain significantly better**; **the first 30 s are critical** for maintaining engagement; narration speed has little influence; a **fixed channel introduction reduces retention**. | Peer-reviewed study (not kids-specific, single channel) |
| Kumar, Viswanathan & Bapna, *Information Systems Research* (online 2026-09-25) | **32,000+ videos from leading children's channels**: higher **visual motion** (optical flow) significantly predicts viewership; randomized YouTube A/B tests with purpose-built educational videos show higher-motion videos generate significantly higher view-rate; eye-tracking indicates motion works mainly by shortening long off-screen attentional lapses. | Peer-reviewed study (children's YouTube) |
| Observed topic data (this report, §3.5) | Within-year topic videos: median duration 230 s; **4–8 min bucket median 66.3 views/day vs 4.7 for 1–4 min** and 9.9 for 8–10 min; all recent kids-channel breakouts are 3:06–4:10. | VERIFIED observation from collected data |

### 6.3 What successful kids videos do in the first seconds

**NOT DIRECTLY OBSERVED.** Caption/timedtext retrieval failed (empty 0-byte responses), so opening narration could not be read. What we *can* say, with labels:

- **Studies:** the first 30 s are critical and a fixed channel intro hurts retention (García-Martínez et al. 2026, 124 STEM videos); higher visual motion raises view-rate in children's educational videos (Kumar et al. 2026, 32,000+ kids' videos + A/B tests + eye-tracking). (Peer-reviewed)
- **Observed metadata (VERIFIED):** top pilot-topic videos are titled as a direct question ("How Airplanes Fly!", "How Does An Airplane Fly?", "How Do Airplanes Work?", "How Do Birds Fly?"). The recent kids breakout Bobo's 100,000 Whys opens its description with a curiosity question and a concrete device: *"Ever wondered how a 300-ton metal bird stays up in the sky? Join Bobo on an epic journey INSIDE a jet engine to discover the 4 steps that make flight possible: Suck, Squeeze, Bang, Blow!"* (verified description text). Thumbnails inspected: SciShow Kids (airliner photo + "HOW DO PLANES FLY?" + Squeaks character + logo), Peekaboo Kidz (Dr. Binocs character + plane + big yellow question text), Woohoo Storytime (3D kid character holding toy planes in a workshop), Little Minds (two excited 3D kids + rocket + "How Do Rockets Fly Into Space?" + "BLAST OFF!" + four topic badges). (VERIFIED visual)

---

## 7. RPM / monetization evidence

> **Every revenue/RPM number below is an ESTIMATE or third-party study — YouTube publishes no official kids RPM. None is a primary platform disclosure.**

| Source (date) | Type | Figure | Notes |
|---|---|---|---|
| **AIR Media-Tech — YouTube Monetization Statistics 2026** (published/updated 2026-10-01; 300 monetized channels, 3,595 channel-months, May 2025–May 2026) | Study — first-party YouTube Studio data from a partner network | **Kids & Teens median long-form RPM $0.33 per 1,000 views (P25–P75 $0.16–$0.88)**; All-niche median $2.30; Education & Science $10.22 (P25–P75 $2.31–$19.50); median channel showed an ad on 53% of views; Kids & Teens Q4 RPM lift +22% | **Kids & Teens has fewer than 10 channels in the sample — AIR marks it "directional".** Stated reason: made-for-kids content cannot serve personalized ads under COPPA. |
| **AIR Media-Tech — Shorts RPM vs Long-Form** (2026-09-16; 274 channels) | Study | Median Shorts RPM $0.07–$0.20 per 1,000 views (most niches); Music $0.97–$1.48; US-heavy audience ~$0.33; Kids & Teens Shorts monetized playback 45.7% vs 12.1% long-form | Shorts pay a fraction of long-form; in Kids they are proportionally more monetizable per playback. |
| **AIR Media-Tech — posting frequency** (2026-07-14; 282 channels) | Study | Kids & Teens large: peak total revenue at 16+ videos/mo ($7,575 median); Kids & Teens medium: peak at 9–15/mo ($1,472 median) | Kids was the only niche where total revenue unambiguously scaled with volume at large scale. |
| **InfluencerMetric — How Much Do Kid YouTubers Make? 2026 Real Data** (2026-12-14; reading 13 Dec 2026) | ESTIMATE — third-party calculator | Kids & family band for a US audience: **$0.60–$2.20 per 1,000 views**; site-wide channel pages use $0.25–$4 per 1,000; Shorts USA $0.15–$0.33 per 1,000 | Authors say "for kids channels the low end is usually the honest one" because made-for-kids ads are not personalized. |
| **Johnson, Lin, Zhong & Cooper — "COPPAcalypse? The YouTube Settlement's Impact on Kids' Content"**, *Management Science* (online 2026-05-04; DOI 10.1287/mnsc.2024.05295) | Peer-reviewed study (5,066 top US channels, difference-in-differences) | Since the Jan-2020 made-for-kids restrictions: MFK creators produce **18% less content**; original content share **−9%**; manual captioning **−28%**; viewer ratings **−9%**; **views of MFK channels −20%** | Restrictions **increased concentration** of both content creation and viewership among the top MFK channels — smaller/long-tail creators were hurt most. |
| **YouTube Help — features turned off on made-for-kids content** (accessed 2026-12-21) | Primary platform policy | **No personalized ads** on kids content. Disabled on MFK videos: autoplay on home, cards or end screens, video watermarks, channel memberships, comments, donate button, likes/dislikes on YouTube Music, live chat, merchandise/ticketing, notification bell, personalized advertising, miniplayer, Super Chat/Stickers, save to playlist/watch later. Channel-level: memberships, notification bell, Posts, Ask Studio | YouTube itself states this "may result in a decrease in revenue" for creators who mark content as made for kids. **Implication:** end screens/cards and notification bell cannot be used to funnel viewers to the next episode on MFK videos. |
| **YouTube Help — determining "made for kids"** (accessed 2026-12-21) | Primary platform policy | Creators must declare whether content is made for kids (FTC agreement / COPPA) | Mis-setting may have platform and legal consequences. |
| **FTC — COPPA Rule final amendments** (press release 2025-01-16) | Primary regulatory | Separate verifiable parental consent for targeted advertising/third-party disclosure; data-retention limits; effective 60 days after Federal Register publication, with one year to come into full compliance | Raises the compliance bar for child-directed services. |

**Revenue arithmetic on the estimates (illustrative only — ESTIMATE-based):**

- At AIR's directional Kids & Teens median **$0.33 RPM**, **100,000 long-form views ≈ $33**; **1,000,000 views ≈ $330**; $1,000 needs ≈ **3.03M** views.
- At InfluencerMetric's US kids/family band **$0.60–$2.20 per 1,000**, **100,000 views ≈ $60–$220**; $1,000 needs ≈ **0.45M–1.67M** views.
- Shorts at ~$0.07–$0.33 per 1,000 engaged views cannot be a primary revenue line for a small channel.
- Seasonal note: AIR reports a **+22% Q4 RPM lift** for Kids & Teens (median) — publishing calendar should weight Oct–Dec.

---

## 8. Top 10 actionable recommendations for Tiny Encounters

Grounded in the evidence above; each item states the evidence it rests on. Items marked **ANALYSIS** are judgement calls the team should test.

1. **Make 4–8 minute long-form the core product; treat Shorts as a small discovery layer.** Evidence: small Kids Entertainment channels posting long-only have 63% more subscribers than long+Shorts mixers at 100K–1M monthly views (AIR 18,000-channel study, 2026-05-28); videos under 8 min retain significantly better (García-Martínez et al. 2026); the 4–8 min bucket had the best median velocity among sub-10-minute topic videos (66.3 vs 4.7 views/day, §3.5); every recent kids breakout on the pilot topic is 3:06–4:10. **Target: 4:30–6:30 min for the "How Do Airplanes Fly?" pilot; 3–4 min acceptable for song/story episodes.**
2. **Reject the "Four Forces of Flight for Kids" template.** Evidence: 12 look-alike 2026 uploads with that title/angle all sit at 1–722 views (§3.4). Instead give the pilot one specific, concrete promise in the title and story, as the two recent kids breakouts did — Woohoo: "Maker Knows Why" song (50,549 views); Bobo's: "inside a jet engine — Suck, Squeeze, Bang, Blow" (52,308 views). (ANALYSIS on wording; view data VERIFIED.)
3. **Open on motion and the question — no fixed channel intro.** Evidence: higher visual motion predicts viewership and A/B-tested view-rate in children's videos (Kumar et al., ISR 2026); first 30 s are critical and fixed channel intros reduce retention (García-Martínez et al. 2026). (ANALYSIS on exact seconds; studies peer-reviewed, second one not kids-specific.)
4. **Use question-style titles with one concrete object and kid-intent wording.** Evidence: every top-relevance pilot video is a question ("How Airplanes Fly!", "How Does An Airplane Fly?", "How Do Airplanes Work?"); autocomplete returns "how do airplanes fly for kids", "how do airplanes fly for preschoolers", "four forces of flight with paper airplanes", "four forces of flight song". **Suggested pilot title pattern (ANALYSIS):** "How Do Airplanes Fly? ✈️ [Character] Flies Inside a Giant Jet Engine!" with description/tags covering "for kids", "for preschoolers", "four forces of flight", "paper airplanes". *(Don't chase "how does lift work for kids" — that SERP is elevators.)*
5. **Thumbnail: big 4–6-word question text + one original character showing emotion + one clear aircraft focal point + high-contrast bright palette.** Evidence: inspected thumbnails of the topic's top performers (SciShow Kids: airliner + "HOW DO PLANES FLY?" + Squeaks; Peekaboo: Dr. Binocs + plane + big yellow question; Little Minds: kids + rocket + "BLAST OFF!" + badges). Collage style only fits a vehicle-compilation video (PaPa TV 1.95M). (ANALYSIS from observed thumbnails.)
6. **Cadence hypothesis: 1 long-form episode per week, plus 1–3 Shorts per month clipped from it with the Related-Video link to the full episode.** Evidence: Woohoo Storytime (1 long/wk, no Shorts) is one of the only recent kids winners on the topic; AIR medium Kids & Teens channels peak at 9–15 uploads/month; AIR's Shorts sweet spot is 1–5/month and it advises linking Shorts to the full lesson. Do **not** burst-upload like Learn Bright's ~25/wk (median 1.1K views). (ANALYSIS; AIR figures are study outputs.)
7. **Design Shorts as vertical 30–60 s single-question hooks (not revenue).** Evidence: AIR: median Shorts RPM $0.07–$0.20/1,000 (US-heavy ~$0.33), though Kids & Teens Shorts are proportionally more monetizable (45.7% vs 12.1% monetized playback); search shelves show flight Shorts already exist for "why do planes fly" and birds (25 each). Use one question per Short ("Why does a plane need a runway?", "What are the 4 forces?") and point to the long episode. (ANALYSIS)
8. **Pick topics by autocomplete-confirmed, child-qualified phrasing, and avoid ambiguous phrases.** Evidence: §4.1 — good: "how do rockets work in space if there is no air", "how do birds fly for kids", "why is the sky blue for kids", "dinosaur facts for kids – [species]", "how do boats/ships float", "how do airplanes fly for preschoolers". Avoid: "how does lift work for kids" (elevators), "why do planes fly" (long-haul trivia), "how do trains work" (games — qualify with "for kids"/"steam trains"). (ANALYSIS from VERIFIED autocomplete/SERPs.)
9. **Build a named, recurring original character and series brand from episode one.** Evidence: character-led franchises dominate the landscape (Peekaboo/Dr. Binocs 8M, Numberblocks 15.8M, Alphablocks 4.27M, Octonauts 2.12M, StoryBots songs still ranking, SciShow Kids' Squeaks, Woohoo's Roys Bedoys); autocomplete shows parents/children search by creator brand names (storybots, dr binocs, magic school bus, mystery doug, kiwico). Plan compilations once a library exists (Crash Course Kids compilations up to 5.55M; Wild Kratts "All Creature Rescues" 680K). (ANALYSIS)
10. **Model monetization at kids RPM and plan non-ad revenue; design for MFK feature limits.** Evidence: AIR Kids & Teens median $0.33/1,000 long-form views (directional, n<10) and InfluencerMetric US kids band $0.60–$2.20/1,000 → 100K views ≈ **$33–$220**; COPPAcalypse: MFK channels saw −20% views and creation/viewership concentrated among the top MFK channels since 2020; YouTube disables end screens, cards, comments, notification bell, playlists-save and personalized ads on MFK content. Therefore: bake "next episode" navigation into the episode itself and the description, weight publishing toward Q4 (+22% Kids RPM lift), never mis-declare audience, and budget for licensing/merch/brand deals/app as the real growth revenue. (ESTIMATE-based.)

---

## 9. Source index (all accessed 2026-12-21 unless dated)

**YouTube pages fetched directly (VERIFIED):**
- Search results: `youtube.com/results?search_query=…&hl=en&gl=US` — queries: how do airplanes fly for kids · how do airplanes fly · why do planes fly · how does lift work for kids · four forces of flight for kids · how do birds fly for kids · how do rockets work for kids (relevance and "this year" filter). Raw: `research/_raw/q*_*.json`.
- Watch pages: `youtube.com/watch?v=<videoId>` for 172 unique videos. Raw: `research/_raw/videos/*.json`.
- Autocomplete: `suggestqueries.google.com/complete/search?client=firefox&ds=yt&hl=en&q=…` (22 seeds). Raw: `research/_raw/autocomplete.json`, `autocomplete_extra.json`.
- Channel pages (`youtube.com/@handle` / `/channel/UC…`) + RSS (`youtube.com/feeds/videos.xml?channel_id=…`) for: SciShow Kids UCRFIPG2u1DxKLNuE3y2SjHA · Peekaboo Kidz UCxlJ45KjG4XVcQ_hd8j227A · Smile and Learn – English UCxoDMG0tvaYO5Xobvtqw5nw · Happy Learning English UC8eJxPzmvTb12v7LlZUJcLQ · Homeschool Pop UCfPyVJEBD7Di1YYjTdS2v8g · Learn Bright UCKCsVSA5THlkHbnkZTPm6-g · Crash Course Kids UCONtPx56PSebXJOxbFv-2jQ · Netflix Jr. UCAJnyTWJPpKXuwgWQDdNWrQ · Numberblocks UCPlwvN0w4qFSP1FllALB92w · Alphablocks UC_qs3c0ehDvZkbiEbOj6Drg · Octonauts UCXLLQkbYE-G9jYrra7R4Qsw · Wild Kratts UCxEmDFo1yUbbxjEb9RjitVA · Kurzgesagt UCsXVk37bltHxD1rDPwtNM8Q · Mystery Science UCPRCRM3JKm3sw55lB_427qg · It's AumSum Time UCobgOt3poNKlml3Y5TnVU8Q · Brain Candy TV UCC-o1DSa6pJjLqlmr9s3w8A · TED-Ed UCsooa4yRKGN_zEE8iknghZA · Free School UCebMFnw6WxozGmqGekJHOJg · Learning Junction UCkuJJrqFRjR_8VD_fpX7L6g · Kiddopedia UCFU1IubzLAHnoPA8uRt-SMA · Kids Academy UCqb89GqploCXgz4lsdR-_ww · Woohoo Storytime UCOqnAEejGqVwzTBOVz9DhZA.
- Thumbnails: `i.ytimg.com/vi/<id>/mqdefault.jpg` (8 videos).

**Web sources (fetched):**
- AIR Media-Tech — air.io/en/air-data-findings/youtube-monetization-statistics-2026 (2026-10-01)
- AIR Media-Tech — air.io/en/air-data-findings/youtube-shorts-rpm-vs-long-form-how-much-do-shorts-earn-in-2026 (2026-09-16)
- AIR Media-Tech — air.io/en/air-data-findings/does-posting-more-on-youtube-hurt-your-rpm (2026-07-14)
- AIR Media-Tech — air.io/en/audience-growth/do-youtube-shorts-help-your-long-form-videos-grow-data-from-18000-channels (2026-05-28)
- AIR Media-Tech — air.io/en/creators-spotlight/336-revenue-with-less-long-form-content-kids-channel-case-study (2026-04-23)
- InfluencerMetric — influencermetric.com/blog/how-much-do-kid-youtubers-make (2026-12-14)
- Johnson, Lin, Zhong & Cooper — doi.org/10.1287/mnsc.2024.05295 (2026-05-04; abstract via Semantic Scholar API, publisher page HTTP 403)
- Kumar, Viswanathan & Bapna — doi.org/10.1287/isre.2023.0718 (2026-09-25; abstract via Semantic Scholar API)
- García-Martínez et al. — doi.org/10.1080/21548455.2026.2616740 (2026-02-04; abstract via Semantic Scholar API)
- YouTube Help — support.google.com/youtube/answer/9527654 (made-for-kids features) and /answer/9528076 (determining made-for-kids)
- FTC — ftc.gov press release, "FTC Finalizes Changes to the Children's Privacy Rule…" (2025-01-16)

**Failed / not fetched:** Google Trends (HTTP 429) · YouTube timedtext captions (HTTP 200, 0 bytes) · informs.org publisher page (HTTP 403) · "Learny Bird" channel (not found) · YouTube sort-by-upload-date parameter (ignored).
