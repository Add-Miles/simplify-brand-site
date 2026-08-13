#!/usr/bin/env python3
"""Machine gate for FDE. Exit 0 = allow; 2 = deny."""

from __future__ import annotations

import argparse
import json
import os
import sys
from pathlib import Path

READY_STAGES = {
    "Implementation Ready",
    "Implementation",
    "Operating",
}

ALWAYS_META_PREFIXES = (
    "ai-product-fde-system/",
    "docs/fde/",
    ".cursor/",
)


def load_json(path: Path) -> dict:
    with path.open(encoding="utf-8") as f:
        return json.load(f)


def find_gate_roots_file() -> Path | None:
    env = os.environ.get("FDE_GATE_ROOTS")
    if env:
        p = Path(env).expanduser()
        if p.is_file():
            return p
    here = Path(__file__).resolve()
    candidate = here.parent.parent / "GATE_ROOTS.json"
    if candidate.is_file():
        return candidate
    home = Path.home() / "simplify-net-redesign" / "ai-product-fde-system" / "GATE_ROOTS.json"
    if home.is_file():
        return home
    return None


def match_root(abs_path: Path, roots: list[dict]) -> dict | None:
    s = str(abs_path.resolve())
    best = None
    best_len = -1
    for root in roots:
        rp = str(Path(root["path"]).expanduser().resolve())
        if s == rp or s.startswith(rp + os.sep):
            if len(rp) > best_len:
                best = root
                best_len = len(rp)
    return best


def gate_allows(gate: dict) -> tuple[bool, str]:
    if gate.get("spike") is True:
        return True, "SPIKE"
    if gate.get("allow_implementation") is True:
        return True, "allow_implementation=true"
    stage = str(gate.get("stage") or "")
    if stage in READY_STAGES:
        return True, f"stage={stage}"
    return False, f"stage={stage or '?'} allow_implementation=false spike=false"


def rel_under_root(abs_file: Path, root: Path) -> str:
    try:
        return str(abs_file.resolve().relative_to(root.resolve())).replace("\\", "/")
    except ValueError:
        return str(abs_file)


def path_always_allowed(rel: str, root_cfg: dict) -> bool:
    prefixes = list(root_cfg.get("always_allow_prefixes") or [])
    for pref in ALWAYS_META_PREFIXES:
        if pref not in prefixes:
            prefixes.append(pref)
    if rel == "docs/fde/GATE.json":
        return True
    for pref in prefixes:
        pref = pref.replace("\\", "/")
        if rel == pref.rstrip("/") or rel.startswith(pref):
            return True
    return False


def deny(reason: str, project_root: Path | None = None, gate: Path | None = None) -> dict:
    return {
        "permission": "deny",
        "reason": reason,
        "enforced": True,
        "project_root": str(project_root) if project_root else None,
        "gate": str(gate) if gate else None,
        "agent_message": (
            f"FDE Gate DENY: {reason}. "
            "只允许改 docs/fde/** 与 FDE 系统文件。"
            "放行: GATE.allow_implementation=true 或 "
            "stage∈Implementation Ready|Implementation|Operating 或 spike=true。"
            "总入口: ai-product-fde-system/GLOBAL_CHAIN.md"
        ),
        "user_message": "FDE 未放行：先完成关卡并更新 docs/fde/GATE.json，再写业务代码。",
    }


def decide(file_path: str | None, cwd: str | None = None) -> dict:
    roots_file = find_gate_roots_file()
    if not roots_file:
        return {
            "permission": "allow",
            "reason": "GATE_ROOTS.json missing — fail open",
            "enforced": False,
        }

    roots = (load_json(roots_file).get("roots") or [])
    cwd_path = Path(cwd or os.getcwd()).expanduser().resolve()

    target: Path | None = None
    if file_path:
        target = Path(file_path).expanduser()
        if not target.is_absolute():
            target = (cwd_path / target).resolve()
        else:
            target = target.resolve()

    probe = target.parent if target else cwd_path
    root_cfg = match_root(probe, roots) or match_root(cwd_path, roots)
    if not root_cfg or not root_cfg.get("require_gate", True):
        return {
            "permission": "allow",
            "reason": "path not in GATE_ROOTS",
            "enforced": False,
        }

    project_root = Path(root_cfg["path"]).expanduser().resolve()
    gate_path = project_root / "docs" / "fde" / "GATE.json"

    if target is not None:
        rel = rel_under_root(target, project_root)
        if path_always_allowed(rel, root_cfg):
            return {
                "permission": "allow",
                "reason": f"allowlisted: {rel}",
                "enforced": True,
                "project_root": str(project_root),
            }

    if not gate_path.is_file():
        return deny(
            f"missing {gate_path}",
            project_root,
            None,
        )

    gate = load_json(gate_path)
    ok, why = gate_allows(gate)
    if ok:
        return {
            "permission": "allow",
            "reason": why,
            "enforced": True,
            "project_root": str(project_root),
            "gate": str(gate_path),
        }

    # status-only check (no file): report deny when not open
    if target is None:
        return deny(why, project_root, gate_path)

    return deny(why, project_root, gate_path)


def main() -> int:
    ap = argparse.ArgumentParser(description="Check FDE GATE for a file path")
    ap.add_argument("--file", help="File about to be written")
    ap.add_argument("--cwd", default=os.getcwd())
    ap.add_argument("--json", action="store_true")
    args = ap.parse_args()
    result = decide(args.file, args.cwd)
    if args.json:
        print(json.dumps(result, ensure_ascii=False, indent=2))
    else:
        print(f"{result['permission']}: {result.get('reason', '')}")
        if result.get("agent_message") and result["permission"] == "deny":
            print(result["agent_message"])
    return 0 if result["permission"] == "allow" else 2


if __name__ == "__main__":
    sys.exit(main())
