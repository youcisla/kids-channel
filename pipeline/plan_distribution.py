#!/usr/bin/env python3
"""plan_distribution.py — DRY-RUN publication planner & compliance validator (Tiny Encounters v2).

Reads one or more production specs, verifies rendered assets exist, validates metadata against
studio/config/distribution_policy.json AND the saved Brightbean MCP tool schemas, and writes a
dry-run plan with payload previews, idempotency keys, preflight steps and proposed schedule slots.
It NEVER uploads, drafts, schedules or publishes anything.

Usage:
  python pipeline/plan_distribution.py episodes/airplanes/specs/long.json episodes/airplanes/specs/short-lift.json episodes/airplanes/specs/short-thrust.json
  python pipeline/plan_distribution.py <spec.json> [--after 2026-12-22] [--out <plan.json>]
Exit code 1 if any compliance validation fails (e.g. madeForKids missing, account not allowlisted).
"""
import argparse
import datetime as dt
import hashlib
import json
import os
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
POLICY_PATH = os.path.join(ROOT, "studio", "config", "distribution_policy.json")
SCHEMAS_PATH = os.path.join(ROOT, "studio", "config", "brightbean_tool_schemas.json")

WEEKDAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"]


def load_json(p):
    with open(p, "r", encoding="utf-8") as f:
        return json.load(f)


def schema_has_path(schema, path):
    """Walk a JSON schema through properties/additionalProperties/items/anyOf and check a leaf key exists."""
    def walk(node, keys):
        if not keys:
            return True
        if not isinstance(node, dict):
            return False
        k = keys[0]
        if k in (node.get("properties") or {}):
            if walk(node["properties"][k], keys[1:]):
                return True
        ap = node.get("additionalProperties")
        if isinstance(ap, dict) and walk(ap, keys):
            return True
        for sub in node.get("anyOf", []) + node.get("oneOf", []):
            if walk(sub, keys):
                return True
        return False
    return walk(schema, path)


def verify_brightbean_schema():
    """Confirm the MCP tool schemas still expose every field the plan relies on."""
    if not os.path.exists(SCHEMAS_PATH):
        return {"ok": False, "checks": [{"field": "brightbean_tool_schemas.json", "ok": False, "detail": "schema dump missing"}]}
    tools = load_json(SCHEMAS_PATH)["tools"]
    checks = []

    def chk(tool, label, keys):
        t = tools.get(tool)
        ok = bool(t) and schema_has_path(t.get("inputSchema", {}), keys)
        checks.append({"field": f"{tool}:{label}", "ok": ok})

    chk("social_create_draft", "youtube.madeForKids", ["perAccount", "options", "youtube", "madeForKids"])
    chk("social_create_draft", "youtube.privacyStatus", ["perAccount", "options", "youtube", "privacyStatus"])
    chk("social_create_draft", "youtube.containsSyntheticMedia", ["perAccount", "options", "youtube", "containsSyntheticMedia"])
    chk("social_create_draft", "youtube.tags", ["perAccount", "options", "youtube", "tags"])
    chk("social_create_draft", "youtube.categoryId", ["perAccount", "options", "youtube", "categoryId"])
    chk("social_create_draft", "youtube.thumbnail", ["perAccount", "options", "youtube", "thumbnail"])
    chk("social_create_draft", "tiktok.privacyLevel", ["perAccount", "options", "tiktok", "privacyLevel"])
    chk("social_create_draft", "instagram.publishAs", ["perAccount", "options", "instagram", "publishAs"])
    chk("social_create_draft", "facebook.publishAs", ["perAccount", "options", "facebook", "publishAs"])
    for tool in ["social_schedule_post", "social_publish_now", "social_request_media_upload", "social_sign_upload_parts", "social_finalize_media_upload", "social_get_tiktok_creator_info", "social_list_posts", "social_get_analytics", "social_upload_media"]:
        checks.append({"field": f"{tool}:exists", "ok": tool in tools})
    for c in checks:
        c["ok"] = bool(c["ok"])
    return {"ok": bool(all(c["ok"] for c in checks)), "source": SCHEMAS_PATH, "toolCount": by_count(tools), "checks": checks}


def by_count(tools):
    return len(tools)


def next_slots(policy, after_date, n=2):
    ph = policy["phases"][policy.get("activePhase", "P1")]
    out = {"long": [], "short": []}
    hh, mm = [int(x) for x in ph["time_local"].split(":")]
    d = after_date
    guard = 0
    while (len(out["long"]) < n or len(out["short"]) < n) and guard < 120:
        wd = WEEKDAYS[d.weekday()]
        iso = f"{d.isoformat()}T{hh:02d}:{mm:02d}:00+01:00" if policy["phases"][policy["activePhase"]]["timezone"] == "Europe/Paris" else f"{d.isoformat()}T{hh:02d}:{mm:02d}:00"
        if wd in ph["long_days"] and len(out["long"]) < n:
            out["long"].append(iso)
        if wd in ph["short_days"] and len(out["short"]) < n:
            out["short"].append(iso)
        d += dt.timedelta(days=1)
        guard += 1
    return out


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("specs", nargs="+")
    ap.add_argument("--after", default=None, help="start date YYYY-MM-DD for slot previews")
    ap.add_argument("--out", default=None)
    args = ap.parse_args()

    policy = load_json(POLICY_PATH)
    schema_check = verify_brightbean_schema()
    allow = {}
    for platform, accs in policy["accountIsolation"]["allowlist"].items():
        for a in accs:
            allow[a["accountId"]] = {"platform": platform, "handle": a["handle"]}
    blocked_patterns = [p.lower() for p in policy["accountIsolation"].get("blockedHandlePatterns", [])]
    after = dt.date.fromisoformat(args.after) if args.after else dt.date.today() + dt.timedelta(days=1)
    active_phase = policy.get("activePhase", "P1")
    slots = next_slots(policy, after, 4)

    plan = {
        "planVersion": "2.0", "mode": "DRY_RUN", "generatedAt": dt.datetime.now().isoformat(timespec="seconds"),
        "policyVersion": policy["policyVersion"], "activePhase": active_phase, "approvalRequired": True,
        "nothing_was_uploaded_or_scheduled": True,
        "brightbeanSchemaVerification": {"ok": schema_check["ok"], "toolCount": schema_check["toolCount"], "failed": [c for c in schema_check["checks"] if not c["ok"]]},
        "productions": [], "errors": [],
    }
    slot_i = {"long": 0, "short": 0}

    for spec_path in args.specs:
        spec_path = os.path.abspath(spec_path)
        ep_dir = os.path.dirname(os.path.dirname(spec_path))
        spec = load_json(spec_path)
        prod = spec["productionId"]
        out_dir = os.path.join(ep_dir, "out", prod)
        video = os.path.join(out_dir, "video.mp4")
        fmt = spec["format"]
        aspect = spec["render"]["aspect"]
        errs, warns = [], []
        # ---------- asset / QA readiness
        assets = {
            "video": os.path.exists(video), "master": os.path.exists(os.path.join(out_dir, "master.wav")),
            "timing": os.path.exists(os.path.join(out_dir, "timing.json")), "captions_srt": os.path.exists(os.path.join(out_dir, "captions.srt")),
            "poster": os.path.exists(os.path.join(out_dir, "poster.jpg")),
            "contact_sheet": os.path.exists(os.path.join(out_dir, "preview", "contact_sheet.jpg")),
            "thumbnails": sorted([f for f in (os.listdir(os.path.join(out_dir, "thumbnails")) if os.path.isdir(os.path.join(out_dir, "thumbnails")) else [])]),
        }
        duration = None
        video_sha = None
        if assets["video"]:
            with open(video, "rb") as f:
                h = hashlib.sha256()
                for chunk in iter(lambda: f.read(1 << 20), b""):
                    h.update(chunk)
            video_sha = h.hexdigest()
            try:
                timing = load_json(os.path.join(out_dir, "timing.json"))
                duration = float(timing["duration"])
            except Exception:
                pass
        else:
            errs.append("rendered video.mp4 missing")
        for qname in ["audio_report.json", os.path.join("qa", "readcheck.json"), os.path.join("qa", "video_qa.json"), os.path.join("qa", "schema_validation.json")]:
            qp = os.path.join(out_dir, qname)
            if not os.path.exists(qp):
                errs.append(f"QA report missing: {qname}")
                continue
            q = load_json(qp)
            if q.get("passed") is False:
                errs.append(f"QA report not passed: {qname}")

        # ---------- metadata validation
        pub = spec.get("publication", {})
        yt = pub.get("youtube", {})
        mkf_spec = bool(spec.get("audience", {}).get("madeForKids"))
        if not mkf_spec:
            errs.append("spec.audience.madeForKids is not true")
        if yt.get("madeForKids") is not True:
            errs.append("publication.youtube.madeForKids must be explicitly true — YouTube publication BLOCKED")
        rules = policy["platformRules"]["youtube"]
        if len(yt.get("title", "")) > rules["maxTitleChars"]:
            errs.append(f"YouTube title exceeds {rules['maxTitleChars']} chars")
        if len(yt.get("description", "")) > rules["maxDescriptionChars"]:
            errs.append("YouTube description exceeds limit")
        if any(len(t) > rules["maxTagChars"] for t in yt.get("tags", [])):
            errs.append("YouTube tag exceeds 500 chars")
        if yt.get("categoryId") not in ("27", "24", "1", "28", "10"):
            warns.append(f"unusual YouTube categoryId {yt.get('categoryId')} for kids educational content")
        if aspect not in rules["aspects"]:
            errs.append(f"aspect {aspect} not allowed on YouTube")
        if duration is not None:
            rule = rules["long"] if fmt == "long" else rules["short"]
            if not (rule["minSec"] <= duration <= rule["maxSec"]):
                errs.append(f"duration {duration:.1f}s outside {fmt} bounds {rule['minSec']}-{rule['maxSec']}s")
        # account allowlist
        channels = []
        for platform, targets in (pub.get("targets") or {}).items():
            for t in targets:
                aid = t.get("accountId")
                handle = (t.get("handle") or "").lower()
                in_allow = aid in allow
                if any(p in handle for p in blocked_patterns):
                    errs.append(f"account @{t.get('handle')} matches blocked handle pattern")
                if not in_allow:
                    errs.append(f"account {aid} (@{t.get('handle')}) is not in the allowlist")
                    continue
                pr = policy["platformRules"].get(platform, {})
                if platform != "youtube" and pr.get("enabled") is False:
                    errs.append(f"platform {platform} is disabled pending owner confirmation")
                idem = f"te-v2-{prod}-{(video_sha or 'novideo')[:12]}-{platform}-{aid[:8]}"
                channel = {
                    "platform": platform, "accountId": aid, "handle": t.get("handle"), "contentType": rules["long"]["contentType"] if (platform == "youtube" and fmt == "long") else (rules["short"]["contentType"] if platform == "youtube" else f"{platform}_reel" if fmt == "short" else f"{platform}_long"),
                    "format": fmt, "aspect": aspect, "durationSec": duration, "idempotencyKey": idem,
                    "payloadPreview": {
                        "accounts": [aid],
                        "mediaAssetIds": ["<uploaded-video-asset-id>"],
                        "title": yt.get("title") if platform == "youtube" else None,
                        "caption": (yt.get("description") if platform == "youtube" else spec.get("publication", {}).get("shortCaption", ""))[:500],
                        "perAccount": {aid: ({
                            "title": yt.get("title"),
                            "options": {"youtube": {
                                "privacyStatus": yt.get("privacyStatus", "public"),
                                "madeForKids": yt.get("madeForKids"),
                                "containsSyntheticMedia": bool(yt.get("containsSyntheticMedia", False)),
                                "categoryId": yt.get("categoryId"),
                                "tags": yt.get("tags", []),
                                "thumbnail": {"assetId": "<uploaded-thumbnail-asset-id>"} if assets["thumbnails"] else None,
                            }},
                        } if platform == "youtube" else {"caption": spec.get("publication", {}).get("shortCaption", ""), "options": {platform: {"publishAs": "reel"} if platform == "facebook" else {"publishAs": "feed"}}})},
                    },
                    "preflight": list(policy["platformRules"].get(platform, {}).get("preflight", [])),
                    "localAssets": {"video": os.path.relpath(video, ROOT), "thumbnail": os.path.join(os.path.relpath(out_dir, ROOT), "thumbnails", assets["thumbnails"][0]) if assets["thumbnails"] else None, "poster": os.path.join(os.path.relpath(out_dir, ROOT), "poster.jpg"), "srt": os.path.join(os.path.relpath(out_dir, ROOT), "captions.srt")},
                    "scheduleHypothesis": slots["long" if fmt == "long" else "short"][slot_i["long" if fmt == "long" else "short"] % len(slots["long" if fmt == "long" else "short"])] if slots["long" if fmt == "long" else "short"] else None,
                    "approval": {"required": True, "status": "NOT_APPROVED"},
                }
                # strip None thumbnail option if not present
                if isinstance(channel["payloadPreview"]["perAccount"][aid].get("options", {}).get("youtube"), dict) and channel["payloadPreview"]["perAccount"][aid]["options"]["youtube"].get("thumbnail") is None:
                    channel["payloadPreview"]["perAccount"][aid]["options"]["youtube"].pop("thumbnail", None)
                channels.append(channel)
        if fmt == "long":
            slot_i["long"] += 1
        else:
            slot_i["short"] += 1
        if not channels:
            errs.append("no allowlisted publication target in spec.publication.targets")
        entry = {
            "productionId": prod, "spec": os.path.relpath(spec_path, ROOT), "format": fmt, "aspect": aspect,
            "title": spec.get("title"), "durationSec": duration, "videoSha256": video_sha, "assets": assets,
            "channels": channels, "ready": bool(not errs), "errors": errs, "warnings": warns,
            "manualApprovalChecklist": policy["approval"]["humanReviewedFlags"],
        }
        plan["productions"].append(entry)
        plan["errors"].extend([f"{prod}: {e}" for e in errs])

    plan["ok"] = bool(not plan["errors"] and schema_check["ok"])
    out_path = args.out or os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(args.specs[0]))), "out", "distribution_plan.dryrun.json")
    os.makedirs(os.path.dirname(out_path), exist_ok=True)
    with open(out_path, "w", encoding="utf-8") as f:
        json.dump(plan, f, indent=2)

    print(f"[plan] DRY-RUN — nothing uploaded/drafted/scheduled. ok={plan['ok']} schema_ok={schema_check['ok']} productions={len(plan['productions'])}")
    for p in plan["productions"]:
        print(f"  {p['productionId']}: format={p['format']} aspect={p['aspect']} duration={p['durationSec']}s ready={p['ready']} targets={[c['platform']+':'+str(c['handle']) for c in p['channels']]}")
        for c in p["channels"]:
            print(f"     -> {c['contentType']} idem={c['idempotencyKey']} slot~{c['scheduleHypothesis']} preflight={c['preflight']}")
        for e in p["errors"]:
            print("     ERROR:", e)
    if plan["errors"]:
        print(f"[plan] {len(plan['errors'])} error(s) — fix before any publication", file=sys.stderr)
    print("[plan] wrote", out_path)
    if not plan["ok"]:
        sys.exit(1)


if __name__ == "__main__":
    main()
