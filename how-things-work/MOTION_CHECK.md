# Motion check

Finds stretches of a finished video where the picture hardly changes. Loudness and frozen-frame checks miss these, because captions and small lights keep moving.

```
python how-things-work/motion_check.py how-things-work/videos/<id>/out/video.mp4
```

It needs only ffmpeg and numpy. Run it on each finished format (`video.mp4`, `wide.mp4`, `tall.mp4`).

## What to do with a warning

`WARN little moves at 10.2-16.2s` is a warning, not a failed check: it never blocks posting or a schedule.

1. Look at the video at the times it names.
2. If the picture really stands still, change that part of the scene: cut to a close-up or a cutaway, move the camera, or show the next step happening. The picture should change every 2 to 4 seconds. A new caption or label alone is not enough.
3. Render again and run the check again.
4. If the hold is deliberate, or there is no time before the slot, post it and write the time range and the reason in the day file's `notes`.

`ERROR` (exit code 1) means the file could not be read. Fix that before posting.

## How it measures

Four times a second it compares the picture with the one a second earlier and takes the share of the picture that changed. A stretch under 8% for 4 seconds or longer is reported. A cut ends a stretch.

Calibrated on 25 Dec 2026:

| Video | Median change | Result |
|---|---|---|
| Train wheels (approved quality bar) | 43% | OK |
| Trains, long | 37% | OK |
| Lights short 1 | 41% | OK |
| Lights short 2 | 11% | WARN, 3 stretches |
| Lights short 3, "Why does only one section go dark?" | 5% | WARN, 3 stretches covering most of it |

The limits are **provisional**: five videos, three of them from one dark scene. Review them after the holiday week, before making this a blocking check. A dark background or a small object lowers the score, and a cut between two still pictures raises it, so it does not replace looking at the video.
