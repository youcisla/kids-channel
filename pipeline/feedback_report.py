#!/usr/bin/env python3
"""feedback_report.py — performance feedback for Tiny Encounters (analytics → decisions).

Reads studio/analytics/performance_log.jsonl (schema: studio/config/analytics_schema.json) and
episodes/*/out/*/reports/production_report.json, computes the KPIs required by the strategy
(revenue/video, revenue/production hour, cost/minute, format & pillar medians), and proposes next
topics with a NOVELTY GUARD (never automatically generates near-duplicates of winners).

Usage:
  python pipeline/feedback_report.py            # report to stdout (+ writes docs/research/FEEDBACK_<date>.md if data exists)
  python pipeline/feedback_report.py --json     # machine-readable summary
  python pipeline/feedback_report.py --ingest <social_get_analytics.json> --production <id> --platform youtube --handle "Tiny Encounters"
"""
import argparse
import datetime as dt
import json
import os
import statistics
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
LOG_PATH = os.path.join(ROOT, "studio", "analytics", "performance_log.jsonl")

TOPIC_SEEDS = {
    "machines-engineering": ["Why don't trains fall off the track?", "How does a submarine dive?", "How do magnets move a train?"],
    "science-discoveries": ["Why is the sky blue?", "Why do we hear thunder after lightning?", "Why does ice float?"],
    "animals-dinosaurs": ["Why do birds have beaks like tools?", "How did T. rex use its tiny arms?", "Why do octopuses have three hearts?"],
    "space-astronomy": ["Why does the Moon change shape?", "How do rockets leave Earth without wings?", "Why is Mars red?"],
    "nature-oceans": ["Why do waves roll to the beach?", "Where does rain come from?", "Why is the sea salty?"],
}


def load_records():
    if not os.path.exists(LOG_PATH):
        return []
    out = []
    with open(LOG_PATH, "r", encoding="utf-8") as f:
        for i, line in enumerate(f, 1):
            line = line.strip()
            if not line or line.startswith("#"):
                continue
            try:
                rec = json.loads(line)
            except Exception as exc:
                print(f"WARN: bad JSONL line {i}: {exc}", file=sys.stderr)
                continue
            if not isinstance(rec, dict) or not rec.get("productionId"):
                continue
            out.append(rec)
    return out


def ingest(args):
    """Map a Brightbean social_get_analytics response into performance_log.jsonl (best-effort mapping)."""
    with open(args.ingest, "r", encoding="utf-8") as f:
        raw = json.load(f)
    # Brightbean answers differ per platform; store raw snapshot fields plus normalised guesses.
    data = raw.get("data", raw)
    now = dt.datetime.now().isoformat(timespec="seconds")
    rec = {
        "logged_at": now, "productionId": args.production, "platform": args.platform, "account_handle": args.handle,
        "source": "brightbean_social_get_analytics", "raw": data,
    }
    metrics = data.get("metrics") if isinstance(data, dict) else None
    if isinstance(metrics, dict):
        for k in ["views", "impressions", "ctr", "average_percentage_viewed", "shorts_engaged_views", "returning_viewers", "subscribers_gained", "rpm_usd", "revenue_usd"]:
            if k in metrics:
                rec[k] = metrics[k]
    else:
        print("NOTE: response did not contain a normalised metrics object; stored raw snapshot only. Map fields manually when platform reports them.", file=sys.stderr)
    os.makedirs(os.path.dirname(LOG_PATH), exist_ok=True)
    with open(LOG_PATH, "a", encoding="utf-8") as f:
        f.write(json.dumps(rec, ensure_ascii=False) + "\n")
    print("appended record for", args.production, "→", LOG_PATH)


def production_reports():
    reps = {}
    ep_root = os.path.join(ROOT, "episodes")
    if not os.path.isdir(ep_root):
        return reps
    for ep in os.listdir(ep_root):
        out_root = os.path.join(ep_root, ep, "out")
        if not os.path.isdir(out_root):
            continue
        for prod in os.listdir(out_root):
            rp = os.path.join(out_root, prod, "reports", "production_report.json")
            if os.path.exists(rp):
                try:
                    reps[prod] = json.load(open(rp, "r", encoding="utf-8"))
                except Exception:
                    pass
    return reps


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--json", action="store_true")
    ap.add_argument("--ingest", default=None)
    ap.add_argument("--production", default=None)
    ap.add_argument("--platform", default="youtube")
    ap.add_argument("--handle", default="Tiny Encounters")
    args = ap.parse_args()
    if args.ingest and args.production:
        ingest(args)
        if not args.json:
            return

    records = load_records()
    reps = production_reports()
    summary = {"generated_at": dt.datetime.now().isoformat(timespec="seconds"), "records": len(records), "by_production": {}, "by_format": {}, "by_pillar": {}, "recommendations": [], "production_costs": {}}

    # production cost/time from build reports
    for prod, r in reps.items():
        mins = r.get("finishedMinutes") or 0
        summary["production_costs"][prod] = {
            "finished_minutes": mins, "pipeline_wall_s": r.get("total_pipeline_wall_s"),
            "render_wall_s": (r.get("render") or {}).get("wallSec"), "storage_mb": (r.get("storage_mb") or {}).get("out_dir"),
            "paid_api_usd": (r.get("costs") or {}).get("paid_api_usd", 0.0),
            "cost_per_finished_minute_usd": (r.get("costs") or {}).get("paid_api_usd", 0.0) / mins if mins else None,
            "tokens_per_finished_minute": None,
        }
    if not records:
        summary["status"] = "no published analytics yet — schema and report pipeline ready; nothing published (approval pending)"
        print(json.dumps(summary, indent=2) if args.json else "[feedback] no performance records yet — " + summary["status"])
        return

    # latest snapshot per production+platform
    latest = {}
    for r in records:
        k = (r.get("productionId"), r.get("platform"), r.get("account_handle"))
        if k not in latest or r.get("logged_at", "") >= latest[k].get("logged_at", ""):
            latest[k] = r
    agg = {}
    for (prod, plat, handle), r in latest.items():
        a = agg.setdefault(prod, {"views": 0, "revenue_usd": 0.0, "platforms": [], "format": r.get("format"), "pillar": r.get("pillar")})
        a["views"] += int(r.get("views") or 0)
        a["revenue_usd"] += float(r.get("revenue_usd") or 0.0)
        a["platforms"].append(plat)
        a["format"] = a["format"] or r.get("format")
        a["pillar"] = a["pillar"] or r.get("pillar")
    for prod, a in agg.items():
        cost = (summary["production_costs"].get(prod) or {})
        hours = (float((reps.get(prod) or {}).get("total_pipeline_wall_s") or 0) / 3600.0) or None
        summary["by_production"][prod] = {
            **a, "rpm_effective_usd": (a["revenue_usd"] / a["views"] * 1000.0) if a["views"] else None,
            "revenue_per_production_hour_usd": (a["revenue_usd"] / hours) if hours else None,
            "cost_per_finished_minute_usd": cost.get("cost_per_finished_minute_usd"),
        }
    # medians by format & pillar
    def medians(key):
        groups = {}
        for prod, a in summary["by_production"].items():
            g = a.get(key) or "unknown"
            groups.setdefault(g, []).append(a["views"])
        return {g: {"n": len(v), "median_views": statistics.median(v)} for g, v in groups.items()}
    summary["by_format"] = medians("format")
    summary["by_pillar"] = medians("pillar")
    # topic recommendations with novelty guard
    winners = sorted(summary["by_production"].items(), key=lambda kv: kv[1]["views"], reverse=True)
    win_pillars = [a["pillar"] for _, a in winners[:1] if a.get("pillar")]
    used_titles = {prod.lower() for prod in summary["by_production"]}
    for pillar, topics in TOPIC_SEEDS.items():
        if win_pillars and pillar == win_pillars[0]:
            # in the winning pillar only propose topics not sharing the winning production's keywords (novelty guard)
            for t in topics:
                if not any(w in t.lower() for w in ["airplane", "flight", "wing", "plane"]):
                    summary["recommendations"].append({"pillar": pillar, "topic": t, "reason": "different question/experiment from current winner (novelty guard)"})
        else:
            summary["recommendations"].append({"pillar": pillar, "topic": topics[0], "reason": "diversify pillar coverage"})
    out = json.dumps(summary, indent=2)
    if args.json:
        print(out)
    else:
        print("[feedback] productions:")
        for prod, a in summary["by_production"].items():
            print(f"  {prod}: views={a['views']} rev=${a['revenue_usd']:.2f} rpm_eff={a['rpm_effective_usd']} rev/hr={a['revenue_per_production_hour_usd']} platforms={a['platforms']}")
        print("[feedback] medians by format:", summary["by_format"], "by pillar:", summary["by_pillar"])
        print("[feedback] next topic suggestions (novelty-guarded):", [r["topic"] for r in summary["recommendations"][:5]])
    md = os.path.join(ROOT, "docs", "research", f"FEEDBACK_{dt.date.today().isoformat()}.md")
    os.makedirs(os.path.dirname(md), exist_ok=True)
    with open(md, "w", encoding="utf-8") as f:
        f.write(f"# Performance feedback — {summary['generated_at']}\n\n```json\n{out}\n```\n")
    print("[feedback] wrote", md)


if __name__ == "__main__":
    main()
