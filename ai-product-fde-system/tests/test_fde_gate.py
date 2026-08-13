#!/usr/bin/env python3
"""Regression for FDE L1 gate."""

from __future__ import annotations

import importlib.util
import sys
import tempfile
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
CHECKER = ROOT / "tools" / "check_fde_gate.py"


def load():
    spec = importlib.util.spec_from_file_location("check_fde_gate", CHECKER)
    mod = importlib.util.module_from_spec(spec)
    assert spec.loader
    spec.loader.exec_module(mod)
    return mod


def main() -> int:
    mod = load()
    fails = []

    # 1) simplify business file should DENY (Discovery, allow false)
    r = mod.decide(
        str(ROOT.parent / "deploy-flashlaunch" / "index.html"),
        str(ROOT.parent),
    )
    if r["permission"] != "deny":
        fails.append(f"expected deny deploy-flashlaunch, got {r}")

    # 2) ai-product-fde-system should ALLOW
    r = mod.decide(str(ROOT / "GLOBAL_CHAIN.md"), str(ROOT.parent))
    if r["permission"] != "allow":
        fails.append(f"expected allow GLOBAL_CHAIN, got {r}")

    # 3) docs/fde GATE itself ALLOW
    r = mod.decide(str(ROOT.parent / "docs" / "fde" / "GATE.json"), str(ROOT.parent))
    if r["permission"] != "allow":
        fails.append(f"expected allow GATE.json, got {r}")

    # 4) 闲鱼 Operating should ALLOW business path
    xy = Path.home() / "闲鱼"
    if (xy / "docs" / "fde" / "GATE.json").is_file():
        r = mod.decide(str(xy / "scripts" / "publish_listing.py"), str(xy))
        if r["permission"] != "allow":
            fails.append(f"expected allow 闲鱼 scripts, got {r}")

    # 5) mileswang Discovery should DENY business (non-docs)
    mw = Path.home() / "mileswang-world"
    if (mw / "docs" / "fde" / "GATE.json").is_file():
        # create a fake business path decision
        r = mod.decide(str(mw / "src" / "App.tsx"), str(mw))
        if r["permission"] != "deny":
            fails.append(f"expected deny mileswang src, got {r}")
        r = mod.decide(str(mw / "docs" / "fde" / "WEBSITE_SPEC.md"), str(mw))
        if r["permission"] != "allow":
            fails.append(f"expected allow mileswang docs/fde, got {r}")

    if fails:
        print("FAIL")
        for f in fails:
            print(" -", f)
        return 1
    print("PASS", len(["1", "2", "3"]), "+ optional roots")
    return 0


if __name__ == "__main__":
    sys.exit(main())
