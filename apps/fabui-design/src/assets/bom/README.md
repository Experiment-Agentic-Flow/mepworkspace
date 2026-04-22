# Westminster full BOM asset

`westminster-pipe-demo-2024-bom.json` is generated from the three Revit schedule CSVs (same source as `WESTMINSTER_PIPE_DEMO_BOM_REFERENCE.md`).

Regenerate (from repo root, with CSVs available):

```bash
WESTMINSTER_PIPE_DEMO_CSV_DIR="/path/to/revit 2" \
  python3 apps/fabui-design/docs/scripts/generate-westminster-full-bom.py
```

The app loads this file when the viewer has a matching Westminster / Corsa pipe demo model open (see `BomDataService.shouldLoadFullWestminsterBom`).

The BOM grid (`bom-grid`) already uses DevExtreme **virtual scrolling** (`dxo-scrolling mode="virtual"`), which is appropriate for ~4k rows.
