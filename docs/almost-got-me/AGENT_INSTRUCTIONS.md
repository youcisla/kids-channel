# Instructions for Claude Code: Almost Got Me, Season 1

Put this file and season1_scripts.md in docs/almost-got-me/. Season scripts are approved.

## 0. Preflight (stop and tell me if any fails)
- List Brightbean accounts. Post ONLY to the Almost Got Me brand accounts. Show me their names and ids once.
- Confirm the key can schedule directly. If a post lands in Review, tell me which setting to change.
- Confirm the YouTube channel and uploads are NOT made for kids.
- Pick the first username free on all four: almostgotmeshow, almostgotmetv, noraalmostgotme, itsalmostgotme.
  Display name "Almost Got Me". Avatar: Nora. Rename and update bio, picture, banner and category.
- The repo is public. Run a secret scan before every push. Commit and push the cast, pilot source and pipeline.

## 1. Delete the old videos
List with counts: all Brightbean drafts, published WonderSprouts posts on the four platforms,
rendered kids video files, and the Almost Got Me pilot render. Ask me for one yes, then delete.
Keep source code, docs, Nora/Slick designs and the pilot script. Report anything you can't delete.

## 2. Characters
Nora in every style: amber face, dark bun with two gold pins, teal round glasses, teal coat, coral tote.
Slick: violet, rubbery arms, coral bow tie, smile mask on a red string.
Make one reference sheet per style and reuse the same rig. Fail the build if a trait is missing.

## 3. Production loop (one episode at a time, never batch)
For each episode in date order:
 a. Read the official source for the scam. If it doesn't support the tell and the action, use a backup.
 b. Render in the assigned style from github.com/doorlessai/explainer-video.
 c. Gates: 1080x1920 (long: 1920x1080), length 65-80 s (long: 8-10 min), about -14 LUFS, captions in sync,
    text inside safe areas, frames inspected, sound present. A failed gate means fix, not post.
 d. Upload, schedule on all four, read it back, add one ledger row per platform.
 e. Only then start the next one. No approval needed from me.
Stay at least 2 days ahead of the calendar. Resume from the ledger after any interruption.
Never schedule the same episode twice (use an idempotency key: episode + platform).

## 4. Posting times (Europe/Paris)
Shorts, daily: Facebook 15:00, Instagram 18:00, TikTok 19:00, YouTube 22:00.
Long: YouTube, Sunday 16:00.

## 5. Per post
Own title, caption, tags and cover per platform. Credit the source in the description.
Never show a working scam script, real victim or real brand as villain.
Set AI-disclosure fields according to each platform's current official rule.

## 6. Instagram trial reels
Brightbean has no trial option. Publish normal reels for now.
When the account is professional, public and has 200 followers, check the Trial toggle in the app.
If present, connect Instagram to Postiz and use is_trial_reel with graduation_strategy SS_PERFORMANCE.

## 7. Reporting
Daily: scheduled, published (URL), failed. Weekly: views, average % watched, 3-second hold,
follows and shares per style and per posting time. On 21 Jan recommend the two styles to keep.
If two posts fail or get a policy warning, pause and tell me.
