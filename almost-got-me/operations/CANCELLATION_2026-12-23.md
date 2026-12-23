# Almost Got Me — Owner stop order: all schedules cancelled (2026-12-23 14:27 UTC)

> **Standing rule from the owner (2026-12-23):** nothing is to be scheduled or published until the owner
> writes **APPROVED** together with the episode number (e.g. `APPROVED S1E01`). Until then every post stays
> a draft. Do not schedule, re-schedule, replace or publish any post without that written approval.
> Do not delete posts.

## Action taken
- Every Almost Got Me post across Facebook, Instagram, TikTok and YouTube was cancelled with
  `social_cancel_post` (unique idempotency key per call: `stop-cancel-<postId>-<timestamp>`), then read back
  individually with `social_get_post` and again with `social_list_posts`.
- 27 posts went from `scheduled` back to **`draft`**. Nothing was deleted.
- Machine-readable record of the before/after statuses and cancel keys: `stop_cancel_2026-12-23.json`.
- `ledger.csv` updated: all rows now `draft`, except S1E01 Facebook which is `published` (it went live before
  the stop order arrived).

## Already live (cannot be un-published by cancelling)
- **S1E01 “The Parcel That Wasn’t” — Facebook** post `03fee463-a763-4b42-8bf8-9f08138ee625`,
  published **2026-12-23 14:05:27 UTC** (15:00 Paris slot). Media asset `86871199-…` (v3: fixed legs,
  `track-parcel.example`). The other three S1E01 posts (Instagram, TikTok, YouTube) were still scheduled and
  are now drafts.
- No other Almost Got Me post is live on any of the four accounts (fresh `published` list readback at
  ≈14:29 UTC: Instagram 0, TikTok 0, YouTube 0 AGM published; Facebook only the S1E01 post above).
  The other published posts on those accounts are older Wondersprouts/airplanes videos, not Almost Got Me.

## Status of every Almost Got Me post (readback after cancel)

| Episode | Platform | Post ID | Was scheduled (UTC) | Status after cancel (readback) | Published at |
|---|---|---|---|---|---|
| s1e01 | facebook | `03fee463-a763-4b42-8bf8-9f08138ee625` | 2026-12-23T14:00 | **published** | 2026-12-23T14:05:27 |
| s1e01 | instagram | `cb967d83-bd49-4379-9b74-8273013b2602` |  | **draft** |  |
| s1e01 | tiktok | `6a930d2f-3f5a-436f-bbb5-43cf9292a04f` |  | **draft** |  |
| s1e01 | youtube | `56b6dd26-b7d5-4dea-9637-72376713bc2f` |  | **draft** |  |
| s1e02 | facebook | `1ec2e7fa-542f-49a3-8e70-4e7ba72851e2` |  | **draft** |  |
| s1e02 | instagram | `b3967357-b829-4130-8502-41756d9d17ab` |  | **draft** |  |
| s1e02 | tiktok | `4b8243b0-b902-4d45-b606-cb629fae7e2e` |  | **draft** |  |
| s1e02 | youtube | `5d08830a-30dc-4b77-9fe7-648fa4194b88` |  | **draft** |  |
| s1e03 | facebook | `80d2faa4-6529-418f-99d5-de522add142c` |  | **draft** |  |
| s1e03 | instagram | `2a10ab81-4269-439e-8521-5e034e19e9b8` |  | **draft** |  |
| s1e03 | tiktok | `d9a99d41-397e-4843-99b1-6c68f376528b` |  | **draft** |  |
| s1e03 | youtube | `9505f219-0b08-4700-87db-30fc8f06ca46` |  | **draft** |  |
| s1e04 | facebook | `3361f66c-6add-41f5-aa41-d1aff9f28903` |  | **draft** |  |
| s1e04 | instagram | `6da3d010-073b-47ec-bac1-6989a871945f` |  | **draft** |  |
| s1e04 | tiktok | `e462b135-0aa7-44b1-9892-6e5a34dc59bf` |  | **draft** |  |
| s1e04 | youtube | `16cd48a7-03f1-48fb-bd80-1af8bf57ea2f` |  | **draft** |  |
| l1 | facebook | `c2272b15-3b61-415f-88cf-6d0d136bd065` |  | **draft** |  |
| l1 | instagram | `a1d0b1c1-3e2d-469f-af64-ad3f923a5d7a` |  | **draft** |  |
| l1 | tiktok | `8d1825be-78f6-4cbf-a26e-83cd76d6ef3e` |  | **draft** |  |
| l1 | youtube | `d9e783f3-ae0d-4ac2-8def-87fd5eec98ce` |  | **draft** |  |
| s1e05 | facebook | `9e7c03ff-eff2-4467-ae26-9b937c6c3db4` |  | **draft** |  |
| s1e05 | instagram | `5fe20a29-34e3-4083-ab7d-27c4da994c4e` |  | **draft** |  |
| s1e05 | tiktok | `082b6041-9b00-46dc-93db-04de4147974f` |  | **draft** |  |
| s1e05 | youtube | `66874231-1fac-4a18-9a42-2eead472c3a3` |  | **draft** |  |
| s1e06 | facebook | `49545af7-3c49-4763-b0d7-5b586a6a9afc` |  | **draft** |  |
| s1e06 | instagram | `0806cddf-b384-4bd1-a59b-19a6d7647c53` |  | **draft** |  |
| s1e06 | tiktok | `8d1530f2-cf55-43bb-87ed-7dc3f84af0bc` |  | **draft** |  |
| s1e06 | youtube | `3e4b259b-94c5-4167-b6f0-7d5a45e68097` |  | **draft** |  |


## Counts after cancel (fresh list readback, ≈14:29 UTC)
- Facebook: 6 drafts, 1 published (S1E01)
- Instagram: 7 drafts, 0 published
- TikTok: 7 drafts, 0 published
- YouTube: 7 drafts, 0 published
- Total: 28 posts — 27 draft, 1 published (S1E01 Facebook).

## To resume later
Only after the owner writes `APPROVED <episode>`: schedule that one episode’s four draft posts again
(e.g. with a reschedule script using fresh idempotency keys — see `pipeline/reschedule_episode.mjs`, which
uses a timestamp stamp; static keys replay cached responses in Brightbean and are a silent no-op).
