#!/usr/bin/env python3
"""Global feedback ledger: append / list open / merge by fingerprint."""

from __future__ import annotations

import argparse
import json
import sys
from datetime import date
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
LOG = ROOT / "FEEDBACK_LOG.jsonl"
INDEX = ROOT / "FEEDBACK_INDEX.md"


def read_all() -> list[dict]:
    if not LOG.is_file():
        return []
    rows = []
    for line in LOG.read_text(encoding="utf-8").splitlines():
        line = line.strip()
        if not line:
            continue
        rows.append(json.loads(line))
    return rows


def write_all(rows: list[dict]) -> None:
    LOG.write_text(
        "".join(json.dumps(r, ensure_ascii=False) + "\n" for r in rows),
        encoding="utf-8",
    )
    write_index(rows)


def write_index(rows: list[dict]) -> None:
    open_rows = [r for r in rows if r.get("open")]
    closed = [r for r in rows if not r.get("open")]
    lines = [
        "# Feedback Index（自动生成 · 勿手改）",
        "",
        f"源：`FEEDBACK_LOG.jsonl` · 更新：{date.today().isoformat()}",
        "",
        "## Open（开场必读）",
        "",
    ]
    if not open_rows:
        lines.append("_无 open 条目_")
    else:
        lines.append("| ID | count | type | symptom | enforcement | fix_status |")
        lines.append("|----|-------|------|---------|--------------|------------|")
        for r in sorted(open_rows, key=lambda x: (-int(x.get("count") or 1), x.get("id") or "")):
            lines.append(
                f"| {r.get('id')} | {r.get('count')} | {r.get('type')} | "
                f"{r.get('symptom','')[:60]} | {r.get('enforcement')} | {r.get('fix_status')} |"
            )
    lines += ["", "## Closed", ""]
    if not closed:
        lines.append("_无_")
    else:
        for r in closed:
            lines.append(
                f"- **{r.get('id')}** ({r.get('fix_status')}/{r.get('enforcement')}): "
                f"{r.get('lesson') or r.get('symptom')}"
            )
    lines.append("")
    INDEX.write_text("\n".join(lines), encoding="utf-8")


def next_id(rows: list[dict]) -> str:
    n = 0
    for r in rows:
        rid = str(r.get("id") or "")
        if rid.startswith("FB") and rid[2:].isdigit():
            n = max(n, int(rid[2:]))
    return f"FB{n+1:03d}"


def cmd_open(_: argparse.Namespace) -> int:
    rows = [r for r in read_all() if r.get("open")]
    if not rows:
        print("OPEN: 0")
        return 0
    print(f"OPEN: {len(rows)} — 本会话开场必须避开/处理：")
    for r in sorted(rows, key=lambda x: (-int(x.get("count") or 1), x.get("id") or "")):
        print(
            f"- {r.get('id')} x{r.get('count')} [{r.get('type')}] "
            f"{r.get('lesson') or r.get('symptom')}"
        )
    return 0


def cmd_list(_: argparse.Namespace) -> int:
    rows = read_all()
    print(json.dumps(rows, ensure_ascii=False, indent=2))
    return 0


def cmd_add(args: argparse.Namespace) -> int:
    rows = read_all()
    fp = args.fingerprint
    today = date.today().isoformat()
    for r in rows:
        if r.get("fingerprint") == fp:
            r["count"] = int(r.get("count") or 1) + 1
            r["last_seen"] = today
            r["open"] = True if args.open is None else args.open
            if args.symptom:
                r["symptom"] = args.symptom
            if args.lesson:
                r["lesson"] = args.lesson
            if args.fix_status:
                r["fix_status"] = args.fix_status
            if args.enforcement:
                r["enforcement"] = args.enforcement
            write_all(rows)
            print(f"MERGED {r['id']} count={r['count']}")
            return 0

    row = {
        "id": next_id(rows),
        "fingerprint": fp,
        "type": args.type,
        "symptom": args.symptom or "",
        "root_cause": args.root_cause or "",
        "fix_status": args.fix_status or "logged",
        "enforcement": args.enforcement or "none",
        "evidence": args.evidence or "",
        "count": 1,
        "open": True if args.open is None else args.open,
        "first_seen": today,
        "last_seen": today,
        "lesson": args.lesson or "",
    }
    rows.append(row)
    write_all(rows)
    print(f"ADDED {row['id']}")
    return 0


def cmd_close(args: argparse.Namespace) -> int:
    rows = read_all()
    for r in rows:
        if r.get("id") == args.id or r.get("fingerprint") == args.id:
            r["open"] = False
            if args.fix_status:
                r["fix_status"] = args.fix_status
            if args.enforcement:
                r["enforcement"] = args.enforcement
            r["last_seen"] = date.today().isoformat()
            write_all(rows)
            print(f"CLOSED {r['id']}")
            return 0
    print("NOT_FOUND", file=sys.stderr)
    return 1


def cmd_reindex(_: argparse.Namespace) -> int:
    write_index(read_all())
    print(f"Wrote {INDEX}")
    return 0


def cmd_selfcheck(args: argparse.Namespace) -> int:
    """Print honesty self-check template; exit 2 if --require-evidence and empty."""
    print("自查（声称完成前必答）：")
    print("1. 改动路径：", args.paths or "（未填 — 不得声称完成）")
    print("2. 物证（GATE/hook/测试输出）：", args.evidence or "（未填 — 不得声称完成）")
    print("3. 范围：", args.scope or "（模板 / 项目实例 / 全局闸 — 必须三选一说清）")
    if args.require_evidence and (not args.paths or not args.evidence or not args.scope):
        print("SELFCHECK_FAIL: 物证不全", file=sys.stderr)
        return 2
    print("SELFCHECK_OK" if args.paths and args.evidence and args.scope else "SELFCHECK_INCOMPLETE")
    return 0


def main() -> int:
    ap = argparse.ArgumentParser(description="FDE global feedback ledger")
    sub = ap.add_subparsers(dest="cmd", required=True)

    sub.add_parser("open", help="List open lessons for session start")
    sub.add_parser("list", help="Dump all JSON")
    sub.add_parser("reindex", help="Rebuild FEEDBACK_INDEX.md")

    a = sub.add_parser("add", help="Add or merge by fingerprint")
    a.add_argument("--fingerprint", required=True)
    a.add_argument(
        "--type",
        required=True,
        choices=[
            "repeat_error",
            "user_dissatisfaction",
            "recurring_incident",
            "overclaim",
            "dead_end",
            "lesson",
        ],
    )
    a.add_argument("--symptom", default="")
    a.add_argument("--root-cause", default="")
    a.add_argument("--lesson", default="")
    a.add_argument("--evidence", default="")
    a.add_argument("--fix-status", default="logged")
    a.add_argument("--enforcement", default="none")
    a.add_argument("--open", dest="open", action=argparse.BooleanOptionalAction, default=True)

    c = sub.add_parser("close", help="Close by id or fingerprint")
    c.add_argument("id")
    c.add_argument("--fix-status", default="verified")
    c.add_argument("--enforcement", default=None)

    s = sub.add_parser("selfcheck", help="Honesty self-check before claiming done")
    s.add_argument("--paths", default="")
    s.add_argument("--evidence", default="")
    s.add_argument("--scope", default="")
    s.add_argument("--require-evidence", action="store_true")

    args = ap.parse_args()
    return {
        "open": cmd_open,
        "list": cmd_list,
        "add": cmd_add,
        "close": cmd_close,
        "reindex": cmd_reindex,
        "selfcheck": cmd_selfcheck,
    }[args.cmd](args)


if __name__ == "__main__":
    sys.exit(main())
