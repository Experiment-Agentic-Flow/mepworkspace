#!/usr/bin/env python3
"""
Generates apps/fabui-design/src/assets/bom/westminster-pipe-demo-2024-bom.json from the same
Revit CSV exports used by generate-westminster-pipe-demo-bom-reference.py.

Reuses parsing helpers from that module (importlib) so column logic stays in sync.

Run from repo root (CSV path optional):
  WESTMINSTER_PIPE_DEMO_CSV_DIR=/path/to/revit\\ 2 \\
    python3 apps/fabui-design/docs/scripts/generate-westminster-full-bom.py
"""

from __future__ import annotations

import importlib.util
import json
import os
import sys
from datetime import datetime, timezone
from pathlib import Path

SCRIPT_DIR = Path(__file__).resolve().parent


def load_bom_reference_module():
    ref_path = SCRIPT_DIR / "generate-westminster-pipe-demo-bom-reference.py"
    spec = importlib.util.spec_from_file_location("westminster_bom_ref", ref_path)
    if spec is None or spec.loader is None:
        raise RuntimeError(f"Cannot load {ref_path}")
    mod = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(mod)
    return mod


def wp_spool_for_system(sys_abbrev: str) -> tuple[str, str, str, str]:
    """Returns (workPackageId, spoolId, spoolName, workPackageName)."""
    s = (sys_abbrev or "").strip()
    m = {
        "HWR": ("wp-hwr", "sp-hwr", "SP-HWR", "WP-HWR Heating Water Return"),
        "HWS": ("wp-hws", "sp-hws", "SP-HWS", "WP-HWS Heating Water Supply"),
        "DCW": ("wp-dcw", "sp-dcw", "SP-DCW", "WP-DCW Domestic Cold Water"),
        "SD": ("wp-drain", "sp-drain", "SP-DRAIN", "WP-Drainage (SD / OD / Vent)"),
        "OD": ("wp-drain", "sp-drain", "SP-DRAIN", "WP-Drainage (SD / OD / Vent)"),
        "V": ("wp-drain", "sp-drain", "SP-DRAIN", "WP-Drainage (SD / OD / Vent)"),
        "HW": ("wp-hw", "sp-hw", "SP-HW", "WP-HW / HWC Hydronic"),
        "HWC": ("wp-hw", "sp-hw", "SP-HW", "WP-HW / HWC Hydronic"),
    }
    if s in m:
        return m[s]
    return ("wp-misc", "sp-misc", "SP-MISC", "WP-Misc (W / G / RL / RS / D)")


def accessory_category(desc: str) -> str:
    low = desc.lower()
    if "valve" in low or "ball" in low:
        return "Valve"
    if any(x in low for x in ("hanger", "support", "clamp", "trapeze")):
        return "Support"
    return "Other"


def sanitize_part_token(s: str) -> str:
    t = "".join(c if c.isalnum() or c in "-_" else "-" for c in s.strip())[:24]
    return t or "UNK"


def main() -> int:
    mod = load_bom_reference_module()

    default_dir = SCRIPT_DIR.parent / "revit-schedules"
    csv_dir = Path(os.environ.get("WESTMINSTER_PIPE_DEMO_CSV_DIR", str(default_dir)))
    if not csv_dir.is_dir():
        alt = Path("/Users/pborgst/Downloads/revit 2")
        if alt.is_dir():
            csv_dir = alt

    pipe_csv = csv_dir / "Pipe Schedule.csv"
    fit_csv = csv_dir / "Pipe Fitting Schedule 2.csv"
    acc_csv = csv_dir / "Pipe Accessory Schedule.csv"
    for p in (pipe_csv, fit_csv, acc_csv):
        if not p.is_file():
            print(f"Missing CSV: {p}", file=sys.stderr)
            return 1

    # SCRIPT_DIR = .../apps/fabui-design/docs/scripts → app root = parents[2]
    app_root = SCRIPT_DIR.parent.parent
    out_path = app_root / "src" / "assets" / "bom" / "westminster-pipe-demo-2024-bom.json"
    out_path.parent.mkdir(parents=True, exist_ok=True)

    MODEL_ID = "westminster-pipe-demo-2024"
    MODEL_NAME = "Westminster Pipe Demo 2024"
    now_iso = datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%S.000Z")

    _, pdata = mod.read_rows(pipe_csv)
    pipe_rows = [r for r in pdata if len(r) > 1 and r[0].strip() == "Pipe"]

    _, fdata = mod.read_rows(fit_csv)
    fit_rows = [r for r in fdata if len(r) > 4 and (r[1].strip() if len(r) > 1 else "")]

    _, adata = mod.read_rows(acc_csv)
    acc_rows = [r for r in adata if len(r) > 20]

    items: list[dict] = []

    # --- Pipes ---
    for i, r in enumerate(pipe_rows, start=1):
        eid = mod.pipe_primary_id(r)
        if not eid:
            continue
        mat, sz = mod.pipe_material_and_size(r)
        sys_a = mod.pipe_system_abbrev(r) or "HWR"
        wp_id, sp_id, sp_name, wp_name = wp_spool_for_system(sys_a)
        pipe_len = r[8].strip() if len(r) > 8 else ""
        sc = mod.pipe_system_classification(r)
        name = f"{sz} — {mat[:60]}"
        desc = f"Westminster pipe; system {sys_a}; length {pipe_len}"
        part = f"PIPE-{sanitize_part_token(sys_a)}-{i:05d}"
        items.append(
            {
                "id": f"wpd-pipe-{i:05d}",
                "globalId": f"GID-WPD-PIPE-{i:05d}",
                "partNumber": part,
                "name": name[:200],
                "description": desc[:500],
                "category": "Pipe",
                "familyName": mat[:120],
                "quantity": 1,
                "length": 10,
                "diameter": 2,
                "size": sz[:40],
                "weight": 12.5,
                "totalWeight": 12.5,
                "position": {"x": 0, "y": 0, "z": 0, "unit": "ft"},
                "properties": {
                    "systemAbbreviation": sys_a,
                    "pipeLength": pipe_len[:80],
                    "materialSpecification": mat[:120],
                    "systemClassification": sc[:80] if sc else "",
                },
                "workPackageId": wp_id,
                "workPackageName": wp_name,
                "spoolId": sp_id,
                "spoolName": sp_name,
                "sourceModels": [
                    {
                        "modelId": MODEL_ID,
                        "modelName": MODEL_NAME,
                        "elementIds": [eid],
                        "importDate": now_iso,
                    }
                ],
                "revitElementIds": [eid],
                "status": "validated",
                "lastModified": now_iso,
                "importSource": "csv",
            }
        )

    # --- Fittings ---
    for i, r in enumerate(fit_rows, start=1):
        eid = mod.fitting_primary_id(r)
        if not eid:
            continue
        fam = mod.fitting_family(r)
        ns = mod.fitting_nominal_size(r)
        sys_a = mod.fitting_system_abbrev(r) or "HWR"
        wp_id, sp_id, sp_name, wp_name = wp_spool_for_system(sys_a)
        item_no = mod.fitting_item_number(r)
        name = (fam[:100] + ("…" if len(fam) > 100 else ""))[:200]
        desc = f"Westminster fitting; system {sys_a}; item {item_no}"
        ang = 90 if ("90" in fam or "Elbow" in fam) else (45 if "45" in fam else None)
        part = f"FIT-{sanitize_part_token(sys_a)}-{i:05d}"
        row: dict = {
            "id": f"wpd-fit-{i:05d}",
            "globalId": f"GID-WPD-FIT-{i:05d}",
            "partNumber": part,
            "name": name,
            "description": desc[:500],
            "category": "Fitting",
            "familyName": fam[:120],
            "quantity": 1,
            "diameter": 2,
            "size": ns[:40],
            "weight": 5.2,
            "totalWeight": 5.2,
            "position": {"x": 0, "y": 0, "z": 0, "unit": "ft"},
            "properties": {
                "systemAbbreviation": sys_a,
                "itemNumber": item_no[:40],
                "familyAndType": fam[:140],
            },
            "workPackageId": wp_id,
            "workPackageName": wp_name,
            "spoolId": sp_id,
            "spoolName": sp_name,
            "sourceModels": [
                {
                    "modelId": MODEL_ID,
                    "modelName": MODEL_NAME,
                    "elementIds": [eid],
                    "importDate": now_iso,
                }
            ],
            "revitElementIds": [eid],
            "status": "validated",
            "lastModified": now_iso,
            "importSource": "csv",
        }
        if ang is not None:
            row["angle"] = ang
        items.append(row)

    # --- Accessories ---
    for i, r in enumerate(acc_rows, start=1):
        eid = mod.accessory_primary_id(r)
        if not eid:
            continue
        desc = mod.accessory_description(r)
        sz = mod.accessory_size(r)
        sys_a = mod.accessory_system_abbrev(r) or "HWR"
        wp_id, sp_id, sp_name, wp_name = wp_spool_for_system(sys_a)
        cat = accessory_category(desc)
        name = (desc[:100] + ("…" if len(desc) > 100 else ""))[:200]
        part = f"ACC-{sanitize_part_token(sys_a)}-{i:05d}"
        items.append(
            {
                "id": f"wpd-acc-{i:05d}",
                "globalId": f"GID-WPD-ACC-{i:05d}",
                "partNumber": part,
                "name": name,
                "description": f"Westminster accessory; system {sys_a}"[:500],
                "category": cat,
                "familyName": "Pipe accessories (schedule)",
                "quantity": 1,
                "size": sz[:50],
                "weight": 8.0,
                "totalWeight": 8.0,
                "position": {"x": 0, "y": 0, "z": 0, "unit": "ft"},
                "properties": {
                    "systemAbbreviation": sys_a,
                    "scheduleDescription": desc[:120],
                },
                "workPackageId": wp_id,
                "workPackageName": wp_name,
                "spoolId": sp_id,
                "spoolName": sp_name,
                "sourceModels": [
                    {
                        "modelId": MODEL_ID,
                        "modelName": MODEL_NAME,
                        "elementIds": [eid],
                        "importDate": now_iso,
                    }
                ],
                "revitElementIds": [eid],
                "status": "validated",
                "lastModified": now_iso,
                "importSource": "csv",
            }
        )

    # Aggregate work packages & spools (same ids as bom-mock-database.ts)
    wp_defs = [
        ("wp-hwr", "WP-HWR Heating Water Return", "HWR piping from Westminster Pipe Demo schedule exports"),
        ("wp-hws", "WP-HWS Heating Water Supply", "HWS piping from Westminster Pipe Demo schedule exports"),
        ("wp-dcw", "WP-DCW Domestic Cold Water", "DCW piping from Westminster Pipe Demo schedule exports"),
        ("wp-drain", "WP-Drainage (SD / OD / Vent)", "Storm, overflow, and vent piping (SD / OD / V)"),
        ("wp-hw", "WP-HW / HWC Hydronic", "Hydronic HW / HWC systems"),
        ("wp-misc", "WP-Misc (W / G / RL / RS / D)", "Additional systems (cold water, gas, risers, etc.)"),
    ]
    sp_defs = [
        ("sp-hwr", "SP-HWR", "wp-hwr", "in-progress"),
        ("sp-hws", "SP-HWS", "wp-hws", "in-progress"),
        ("sp-dcw", "SP-DCW", "wp-dcw", "pending"),
        ("sp-drain", "SP-DRAIN", "wp-drain", "pending"),
        ("sp-hw", "SP-HW", "wp-hw", "completed"),
        ("sp-misc", "SP-MISC", "wp-misc", "pending"),
    ]

    wp_to_items: dict[str, list[str]] = {wid: [] for wid, _, _ in wp_defs}
    for it in items:
        wid = it.get("workPackageId")
        if wid in wp_to_items:
            wp_to_items[wid].append(it["id"])

    sp_to_items: dict[str, list[str]] = {sid: [] for sid, _, _, _ in sp_defs}
    for it in items:
        sid = it.get("spoolId")
        if sid in sp_to_items:
            sp_to_items[sid].append(it["id"])

    work_packages = []
    for wid, wname, wdesc in wp_defs:
        ids = wp_to_items[wid]
        tw = sum(float(it.get("totalWeight") or 0) for it in items if it.get("workPackageId") == wid)
        work_packages.append(
            {
                "id": wid,
                "name": wname,
                "description": wdesc,
                "itemIds": ids,
                "totalWeight": round(tw, 2),
                "totalCost": 0,
                "itemCount": len(ids),
                "priority": "high" if wid in ("wp-hwr", "wp-hws") else "medium",
                "status": "active",
            }
        )

    spools = []
    for sid, sname, wpid, st in sp_defs:
        ids = sp_to_items[sid]
        tw = sum(float(it.get("totalWeight") or 0) for it in items if it.get("spoolId") == sid)
        spools.append(
            {
                "id": sid,
                "name": sname,
                "spoolNumber": sname,
                "workPackageId": wpid,
                "itemIds": ids,
                "totalWeight": round(tw, 2),
                "itemCount": len(ids),
                "status": st,
            }
        )

    assemblies = [
        {
            "id": "asm-wpd-001",
            "name": "ASM Westminster — Level 01 mains",
            "itemIds": [],
            "totalWeight": 0,
            "totalCost": 0,
            "itemCount": 0,
            "status": "approved",
        },
        {
            "id": "asm-wpd-002",
            "name": "ASM Westminster — Branch takeoffs",
            "itemIds": [],
            "totalWeight": 0,
            "totalCost": 0,
            "itemCount": 0,
            "status": "validated",
        },
    ]

    payload = {
        "modelId": MODEL_ID,
        "generatedAt": now_iso,
        "items": items,
        "workPackages": work_packages,
        "spools": spools,
        "assemblies": assemblies,
    }

    out_path.write_text(json.dumps(payload, ensure_ascii=False, indent=2), encoding="utf-8")
    print(f"Wrote {out_path} ({len(items)} items)")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
