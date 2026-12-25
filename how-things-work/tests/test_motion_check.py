"""Run with: python -m pytest how-things-work/tests/test_motion_check.py (needs ffmpeg, no network)."""
import subprocess
import sys
from pathlib import Path

import pytest

SCRIPT = Path(__file__).resolve().parents[1] / "motion_check.py"
sys.path.insert(0, str(SCRIPT.parent))
from motion_check import motion_scan, quiet_ranges  # noqa: E402

STILL = "color=c=0x204060:s=360x640:r=30"
LIVELY = "testsrc2=s=360x640:r=30"


def clip(path, graph):
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-filter_complex", graph, "-map", "[v]",
                    "-c:v", "libx264", "-preset", "ultrafast", "-pix_fmt", "yuv420p", str(path)], check=True)
    return str(path)


def overlay_caption(seconds):
    """A caption-sized box that jumps twice a second over a picture that never changes."""
    return (f"{STILL}:d={seconds}[bg];color=c=white:s=120x24:r=30:d={seconds}[c];"
            f"[bg][c]overlay=x='60+40*mod(floor(t*2),2)':y=500[v]")


def test_static_picture_with_changing_caption_is_flagged(tmp_path):
    report = motion_scan(clip(tmp_path / "a.mp4", overlay_caption(10)))
    assert report["warning"]
    assert report["median_changed_area"] < 0.08
    [r] = report["quiet_ranges"]
    assert r["start"] == 0 and r["end"] == pytest.approx(10, abs=0.5)


def test_grain_does_not_hide_a_static_picture(tmp_path):
    assert motion_scan(clip(tmp_path / "a.mp4", f"{STILL}:d=8,noise=alls=12:allf=t[v]"))["warning"]


def test_lively_clip_passes(tmp_path):
    report = motion_scan(clip(tmp_path / "a.mp4", f"{LIVELY}:d=10[v]"))
    assert not report["warning"] and report["quiet_ranges"] == []


def test_names_only_the_static_middle(tmp_path):
    graph = f"{LIVELY}:d=5[a];{STILL}:d=6[b];{LIVELY}:d=5[c];[a][b][c]concat=n=3[v]"
    [r] = motion_scan(clip(tmp_path / "a.mp4", graph))["quiet_ranges"]
    assert r["start"] == pytest.approx(5, abs=0.5) and r["end"] == pytest.approx(11, abs=0.5)


def test_short_hold_is_not_flagged(tmp_path):
    graph = f"{LIVELY}:d=4[a];{STILL}:d=3[b];{LIVELY}:d=4[c];[a][b][c]concat=n=3[v]"
    assert not motion_scan(clip(tmp_path / "a.mp4", graph))["warning"]


def test_cli_warns_without_blocking_but_fails_on_unreadable_file(tmp_path):
    still = clip(tmp_path / "a.mp4", f"{STILL}:d=6[v]")
    ok = subprocess.run([sys.executable, str(SCRIPT), still], capture_output=True, text=True)
    assert ok.returncode == 0 and "WARN" in ok.stdout and "0.0-" in ok.stdout
    bad = tmp_path / "bad.mp4"
    bad.write_text("not a video")
    assert subprocess.run([sys.executable, str(SCRIPT), str(bad)], capture_output=True).returncode == 1


def test_threshold_separates_the_calibration_videos():
    """Typical levels measured on 25 Dec 2026: 0.05 in the weak short, 0.15 in the calmest good shot."""
    assert quiet_ranges([0.05] * 40) and not quiet_ranges([0.15] * 40)
