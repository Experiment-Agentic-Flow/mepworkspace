#!/usr/bin/env python3
"""
Generates WESTMINSTER_PIPE_DEMO_BOM_REFERENCE.md from Revit schedule CSV exports.

Revit CSV exports for this model have **more data columns than header columns** in the middle
of each row, so naive header-index lookups mis-align (e.g. "Element Unique ID" is not at the
header index in data rows). This script uses **known stable column indices** validated on
Westminster Pipe Demo 2024 exports plus regex validation for Revit UniqueIds.

Default CSV directory: ./revit-schedules/ (copy the three CSVs here) or set:
  WESTMINSTER_PIPE_DEMO_CSV_DIR=/path/to/revit\\ 2

Run from repo root:
  python3 apps/fabui-design/docs/scripts/generate-westminster-pipe-demo-bom-reference.py
"""

from __future__ import annotations

import csv
import os
import re
import sys
from collections import defaultdict
from pathlib import Path

# Revit Element Unique ID (UniqueId): GUID + hex instance suffix
REVIT_UNIQUE_ID = re.compile(
    r"^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}-[0-9a-f]+$",
    re.IGNORECASE,
)

# Westminster / Corsa demo — building system tokens seen in schedule "System Abbreviation" cells
SHORT_SYSTEM_ABBREVS = frozenset(
    {"W", "HW", "HWS", "HWR", "DCW", "HWC", "RL", "RS", "OD", "SD", "V", "G", "D"}
)
LONG_SYSTEM_ABBREVS = frozenset(
    {
        "Domestic Cold Water",
        "Domestic Hot Water",
        "Storm Drain",
        "Overflow Drain",
        "Heating Water Return",
    }
)


def looks_like_numeric_noise(s: str) -> bool:
    """Values that sometimes land in a shifted 'system' column (fixture units, sizes, etc.)."""
    t = s.strip()
    if not t:
        return True
    if '"' in t or "'" in t:
        return True
    if re.fullmatch(r"[\d.,\s/-]+", t):
        return True
    if re.fullmatch(r"\d+(\.\d+)?", t):
        return True
    return False


def resolve_system_abbreviation(row: list[str], window_ranges: tuple[tuple[int, int], ...]) -> str:
    """
    Picks the first cell in each index window, then full row, that matches a known
    system abbreviation. Avoids mis-aligned numeric fields from shifted CSV columns.
    """
    for lo, hi in window_ranges:
        for i in range(lo, min(len(row), hi)):
            s = row[i].strip()
            if looks_like_numeric_noise(s):
                continue
            if s in SHORT_SYSTEM_ABBREVS or s in LONG_SYSTEM_ABBREVS:
                return s
    for c in row:
        s = c.strip()
        if looks_like_numeric_noise(s):
            continue
        if s in SHORT_SYSTEM_ABBREVS or s in LONG_SYSTEM_ABBREVS:
            return s
    return ""


def read_rows(path: Path) -> tuple[list[str], list[list[str]]]:
    with path.open(newline="", encoding="utf-8-sig") as f:
        rows = list(csv.reader(f))
    if len(rows) < 4:
        raise ValueError(f"Unexpected CSV shape: {path}")
    header = rows[1]
    data = rows[3:]
    return header, data


def element_unique_id(row: list[str]) -> str:
    """First cell matching Revit UniqueId pattern."""
    for c in row:
        s = c.strip()
        if REVIT_UNIQUE_ID.match(s):
            return s
    return ""


def pipe_primary_id(row: list[str]) -> str:
    """Stable pipe element id: column 30 in this export when present, else first UniqueId."""
    if len(row) > 30 and REVIT_UNIQUE_ID.match(row[30].strip()):
        return row[30].strip()
    return element_unique_id(row)


def fitting_primary_id(row: list[str]) -> str:
    """
    Fitting element id: in this export, connection GUIDs occupy early columns; the fitting's own
    UniqueId often appears twice (Ifc / internal duplicate). Fallback: first GUID in index >= 90.
    """
    by_val: dict[str, list[int]] = defaultdict(list)
    for i, c in enumerate(row):
        s = c.strip()
        if REVIT_UNIQUE_ID.match(s):
            by_val[s].append(i)
    for val, idxs in by_val.items():
        if len(idxs) >= 2:
            return val
    for i, c in enumerate(row):
        if i < 90:
            continue
        s = c.strip()
        if REVIT_UNIQUE_ID.match(s):
            return s
    return element_unique_id(row)


def accessory_primary_id(row: list[str]) -> str:
    if len(row) > 50 and REVIT_UNIQUE_ID.match(row[50].strip()):
        return row[50].strip()
    return element_unique_id(row)


def pipe_material_and_size(row: list[str]) -> tuple[str, str]:
    mat = row[1].strip() if len(row) > 1 else ""
    size = ""
    if len(row) > 16 and row[16].strip():
        size = row[16].strip()
    elif len(row) > 11 and row[11].strip():
        size = row[11].strip()
    return mat, size or "?"


def pipe_system_abbrev(row: list[str]) -> str:
    """Column 17 is usually System Abbreviation; some rows are shifted and contain sizes."""
    if len(row) > 17:
        s = row[17].strip()
        if s and not looks_like_numeric_noise(s) and (s in SHORT_SYSTEM_ABBREVS or s in LONG_SYSTEM_ABBREVS):
            return s
    return resolve_system_abbreviation(row, ((12, 26), (150, 200)))


def pipe_system_classification(row: list[str]) -> str:
    return row[160].strip() if len(row) > 160 else ""


def pipe_connection_ids(row: list[str]) -> list[str]:
    out: list[str] = []
    for i in (32, 33, 34, 35):
        if len(row) > i:
            s = row[i].strip()
            if s:
                out.append(s)
    return out


def fitting_family(row: list[str]) -> str:
    return row[1].strip() if len(row) > 1 and row[1].strip() else "(no family)"


def fitting_nominal_size(row: list[str]) -> str:
    if len(row) > 8 and row[8].strip():
        return row[8].strip()
    return "?"


def fitting_system_abbrev(row: list[str]) -> str:
    return resolve_system_abbreviation(row, ((150, 200),))


def fitting_item_number(row: list[str]) -> str:
    return row[3].strip() if len(row) > 3 else ""


def accessory_description(row: list[str]) -> str:
    d0 = row[0].strip() if len(row) > 0 else ""
    if d0:
        return d0[:120]
    pd = row[12].strip() if len(row) > 12 else ""
    if pd:
        return pd[:120]
    t = row[22].strip() if len(row) > 22 else ""
    return (t[:120] if t else "(unspecified)")


def accessory_size(row: list[str]) -> str:
    if len(row) > 13 and row[13].strip():
        return row[13].strip()[:50]
    if len(row) > 22 and row[22].strip():
        return row[22].strip()[:50]
    return "?"


def accessory_system_abbrev(row: list[str]) -> str:
    # Column 14 is usually correct; fall back to scanning when empty / misaligned.
    if len(row) > 14:
        s = row[14].strip()
        if s and not looks_like_numeric_noise(s) and (s in SHORT_SYSTEM_ABBREVS or s in LONG_SYSTEM_ABBREVS):
            return s
    return resolve_system_abbreviation(row, ((8, 45), (150, 200)))


def main() -> int:
    default_dir = Path(__file__).resolve().parent.parent / "revit-schedules"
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
            print(f"Missing: {p}", file=sys.stderr)
            return 1

    out_path = Path(__file__).resolve().parent.parent / "WESTMINSTER_PIPE_DEMO_BOM_REFERENCE.md"

    _, pdata = read_rows(pipe_csv)
    pipe_rows = [r for r in pdata if len(r) > 1 and r[0].strip() == "Pipe"]

    pipe_groups: dict[tuple[str, str], dict] = defaultdict(
        lambda: {"count": 0, "systems": defaultdict(int), "classifications": defaultdict(int), "samples": []}
    )
    sys_abbrev_all: dict[str, int] = defaultdict(int)
    conn_nonempty = 0

    for r in pipe_rows:
        mat, size = pipe_material_and_size(r)
        key = (mat, size)
        g = pipe_groups[key]
        g["count"] += 1
        sa = pipe_system_abbrev(r)
        if sa:
            g["systems"][sa] += 1
            sys_abbrev_all[sa] += 1
        sc = pipe_system_classification(r)
        if sc:
            g["classifications"][sc] += 1
        eid = pipe_primary_id(r)
        if eid and len(g["samples"]) < 3:
            g["samples"].append(eid)
        if pipe_connection_ids(r):
            conn_nonempty += 1

    _, fdata = read_rows(fit_csv)
    fit_rows = [r for r in fdata if len(r) > 4 and (r[1].strip() if len(r) > 1 else "")]

    fit_groups: dict[tuple[str, str], dict] = defaultdict(
        lambda: {"count": 0, "systems": defaultdict(int), "samples_eid": [], "samples_item": []}
    )
    for r in fit_rows:
        fam = fitting_family(r)
        ns = fitting_nominal_size(r)
        key = (fam, ns)
        g = fit_groups[key]
        g["count"] += 1
        sa = fitting_system_abbrev(r)
        if sa:
            g["systems"][sa] += 1
            sys_abbrev_all[sa] += 1
        eid = fitting_primary_id(r)
        if eid and len(g["samples_eid"]) < 3:
            g["samples_eid"].append(eid)
        item = fitting_item_number(r)
        if item and len(g["samples_item"]) < 2:
            g["samples_item"].append(item)

    _, adata = read_rows(acc_csv)
    acc_rows = [r for r in adata if len(r) > 20]

    acc_groups: dict[tuple[str, str], dict] = defaultdict(
        lambda: {"count": 0, "systems": defaultdict(int), "samples": [], "product": []}
    )
    for r in acc_rows:
        desc = accessory_description(r)
        sz = accessory_size(r)
        key = (desc[:100], (sz or "?")[:50])
        g = acc_groups[key]
        g["count"] += 1
        sa = accessory_system_abbrev(r)
        if sa:
            g["systems"][sa] += 1
            sys_abbrev_all[sa] += 1
        eid = accessory_primary_id(r)
        if eid and len(g["samples"]) < 3:
            g["samples"].append(eid)
        pd = r[12].strip() if len(r) > 12 else ""
        if pd and len(g["product"]) < 1:
            g["product"].append(pd[:120])

    # Primary element ids per schedule (for typing pipe connection targets)
    pipe_ids = {pipe_primary_id(r) for r in pipe_rows if pipe_primary_id(r)}
    fit_ids = {fitting_primary_id(r) for r in fit_rows if fitting_primary_id(r)}
    acc_ids = {accessory_primary_id(r) for r in acc_rows if accessory_primary_id(r)}

    to_pipe = to_fit = to_acc = to_other = 0
    for r in pipe_rows:
        for nid in pipe_connection_ids(r):
            if nid in pipe_ids:
                to_pipe += 1
            elif nid in fit_ids:
                to_fit += 1
            elif nid in acc_ids:
                to_acc += 1
            else:
                to_other += 1

    neighbor_ids: set[str] = set()
    for r in pipe_rows:
        neighbor_ids.update(pipe_connection_ids(r))

    # System-centric rollup: map system -> counts by kind
    systems_order = ("W", "HW", "HWS", "HWR", "DCW", "HWC", "RL", "RS", "OD", "SD", "V", "G")
    sys_breakdown: dict[str, dict[str, int]] = defaultdict(lambda: {"pipe": 0, "fitting": 0, "accessory": 0})
    for r in pipe_rows:
        sa = pipe_system_abbrev(r)
        if sa:
            sys_breakdown[sa]["pipe"] += 1
    for r in fit_rows:
        sa = fitting_system_abbrev(r)
        if sa:
            sys_breakdown[sa]["fitting"] += 1
    for r in acc_rows:
        sa = accessory_system_abbrev(r)
        if sa:
            sys_breakdown[sa]["accessory"] += 1

    lines: list[str] = []
    lines.append("# Westminster Pipe Demo 2024 — BOM reference")
    lines.append("")
    lines.append("This document is generated from Revit schedule exports for **one model only**:")
    lines.append("the Westminster / Corsa pipe demo (Trimble MEP Demo 2024.rvt family).")
    lines.append("")
    lines.append("Use **`Element Unique ID`** values as Revit UniqueIds when mapping rows to the loaded `.trb`")
    lines.append("in Fab UI Design (viewer element ids are derived from these identifiers).")
    lines.append("")
    lines.append("**Note:** These CSVs have **variable-width rows**; element IDs are resolved by scanning each row")
    lines.append("for a Revit `UniqueId` pattern (not by a single fixed header column index).")
    lines.append("")
    lines.append(
        "**Source CSV directory:** set `WESTMINSTER_PIPE_DEMO_CSV_DIR` to the folder containing the three exports, "
        "or place them under `apps/fabui-design/docs/revit-schedules/`."
    )
    lines.append("")
    lines.append(f"_Resolved path used for this run:_ `{csv_dir}`")
    lines.append("")
    lines.append("Regenerate: `python3 apps/fabui-design/docs/scripts/generate-westminster-pipe-demo-bom-reference.py`")
    lines.append("")
    lines.append("---")
    lines.append("")
    lines.append("## Summary counts")
    lines.append("")
    lines.append("| Schedule | Row count | Unique BOM groups |")
    lines.append("|----------|-----------|-------------------|")
    lines.append(f"| Pipe | {len(pipe_rows)} | {len(pipe_groups)} |")
    lines.append(f"| Pipe fitting | {len(fit_rows)} | {len(fit_groups)} |")
    lines.append(f"| Pipe accessory | {len(acc_rows)} | {len(acc_groups)} |")
    lines.append(f"| **Total elements** | **{len(pipe_rows) + len(fit_rows) + len(acc_rows)}** | |")
    lines.append("")
    lines.append(
        f"- Pipes with at least one **Connection connected object ID** populated: **{conn_nonempty}** / {len(pipe_rows)}."
    )
    lines.append(f"- Distinct neighbor element ids on pipe connections: **{len(neighbor_ids)}**.")
    lines.append("")

    lines.append("## System abbreviation rollup (all schedules)")
    lines.append("")
    lines.append("| System Abbreviation | Approx. parts |")
    lines.append("|---------------------|---------------|")
    for sa, c in sorted(sys_abbrev_all.items(), key=lambda x: -x[1]):
        lines.append(f"| {sa} | {c} |")
    lines.append("")

    lines.append("## System breakdown (pipes / fittings / accessories)")
    lines.append("")
    lines.append("Typical building systems in this demo include **W, HW, HWS, HWR, DCW, HWC, RL, RS, OD, SD, V, G**.")
    lines.append("")
    lines.append("| System | Pipes | Fittings | Accessories |")
    lines.append("|--------|-------|----------|-------------|")
    keys = [s for s in systems_order if s in sys_breakdown]
    keys += sorted(k for k in sys_breakdown if k not in systems_order)
    for sa in keys:
        b = sys_breakdown[sa]
        lines.append(f"| {sa} | {b['pipe']} | {b['fitting']} | {b['accessory']} |")
    lines.append("")

    lines.append("## Pipe BOM (by Material + Size)")
    lines.append("")
    lines.append("| Qty | Material | Size | System abbreviations (top) | Sample Element Unique IDs |")
    lines.append("|-----|----------|------|-----------------------------|---------------------------|")
    for (mat, size), g in sorted(pipe_groups.items(), key=lambda x: -x[1]["count"]):
        top_sys = ", ".join(f"{k} ({v})" for k, v in sorted(g["systems"].items(), key=lambda x: -x[1])[:4])
        if not top_sys:
            top_sys = "—"
        samp = "; ".join(g["samples"][:3])
        lines.append(f"| {g['count']} | {mat} | {size} | {top_sys} | `{samp}` |")
    lines.append("")

    lines.append("## Fitting BOM (by Family + Nominal Size)")
    lines.append("")
    lines.append("Sorted by quantity (descending).")
    lines.append("")
    lines.append("| Qty | Family | Nominal size | System abbreviations (top) | Sample Element Unique ID | Sample Item # |")
    lines.append("|-----|--------|--------------|----------------------------|--------------------------|---------------|")
    for (fam, ns), g in sorted(fit_groups.items(), key=lambda x: -x[1]["count"]):
        top_sys = ", ".join(f"{k} ({v})" for k, v in sorted(g["systems"].items(), key=lambda x: -x[1])[:3])
        if not top_sys:
            top_sys = "—"
        se = "; ".join(g["samples_eid"][:2]) if g["samples_eid"] else "—"
        it = ", ".join(g["samples_item"][:2]) if g["samples_item"] else "—"
        lines.append(f"| {g['count']} | {fam} | {ns} | {top_sys} | `{se}` | {it} |")
    lines.append("")

    lines.append("## Accessory BOM (by Description + Size)")
    lines.append("")
    lines.append("| Qty | Description | Size | System abbreviations (top) | Sample Element Unique ID |")
    lines.append("|-----|-------------|------|----------------------------|--------------------------|")
    for (desc, sz), g in sorted(acc_groups.items(), key=lambda x: -x[1]["count"]):
        top_sys = ", ".join(f"{k} ({v})" for k, v in sorted(g["systems"].items(), key=lambda x: -x[1])[:3])
        if not top_sys:
            top_sys = "—"
        samp = "; ".join(g["samples"][:2]) if g["samples"] else "—"
        lines.append(f"| {g['count']} | {desc} | {sz} | {top_sys} | `{samp}` |")
    lines.append("")

    lines.append("## Connectivity summary")
    lines.append("")
    lines.append("- **`Connection connected object ID-1` … `-4`** on pipe rows (stable indices **32–35** in this export) reference")
    lines.append("  other Revit elements by `UniqueId`.")
    lines.append(
        f"- **Pipe connection endpoints (typed by primary UniqueId in each schedule):** to **pipes** ≈ {to_pipe}, "
        f"to **fittings** ≈ {to_fit}, to **accessories** ≈ {to_acc}, other / unresolved ≈ {to_other} "
        "(connection cells that do not match a resolved primary id in these exports)."
    )
    lines.append("- Use these columns to trace **network topology** for spool or assembly grouping.")
    lines.append("")

    lines.append("## Mock data in codebase")
    lines.append("")
    lines.append("See `libs/fabui-design/viewer-3d/feature/src/lib/components/bom-panel/bom-mock-database.ts` —")
    lines.append("`MOCK_BOM_ITEMS` includes representative **Westminster Pipe Demo** lines with real `Element Unique ID` values in `sourceModels` / `revitElementIds`.")
    lines.append("")

    out_path.write_text("\n".join(lines) + "\n", encoding="utf-8")
    print(f"Wrote {out_path}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
