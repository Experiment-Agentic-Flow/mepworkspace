# Westminster Pipe Demo 2024 — BOM reference

This document is generated from Revit schedule exports for **one model only**:
the Westminster / Corsa pipe demo (Trimble MEP Demo 2024.rvt family).

Use **`Element Unique ID`** values as Revit UniqueIds when mapping rows to the loaded `.trb`
in Fab UI Design (viewer element ids are derived from these identifiers).

**Note:** These CSVs have **variable-width rows**; element IDs are resolved by scanning each row
for a Revit `UniqueId` pattern (not by a single fixed header column index).

**Source CSV directory:** set `WESTMINSTER_PIPE_DEMO_CSV_DIR` to the folder containing the three exports, or place them under `apps/fabui-design/docs/revit-schedules/`.

_Resolved path used for this run:_ `/Users/pborgst/Downloads/revit 2`

Regenerate: `python3 apps/fabui-design/docs/scripts/generate-westminster-pipe-demo-bom-reference.py`

---

## Summary counts

| Schedule           | Row count | Unique BOM groups |
| ------------------ | --------- | ----------------- |
| Pipe               | 1570      | 37                |
| Pipe fitting       | 1549      | 141               |
| Pipe accessory     | 996       | 49                |
| **Total elements** | **4115**  |                   |

- Pipes with at least one **Connection connected object ID** populated: **1563** / 1570.
- Distinct neighbor element ids on pipe connections: **1588**.

## System abbreviation rollup (all schedules)

| System Abbreviation  | Approx. parts |
| -------------------- | ------------- |
| HWR                  | 1119          |
| HWS                  | 1008          |
| DCW                  | 214           |
| SD                   | 190           |
| OD                   | 171           |
| W                    | 163           |
| HW                   | 142           |
| V                    | 111           |
| RS                   | 97            |
| RL                   | 86            |
| HWC                  | 51            |
| G                    | 38            |
| Heating Water Return | 24            |
| D                    | 16            |

## System breakdown (pipes / fittings / accessories)

Typical building systems in this demo include **W, HW, HWS, HWR, DCW, HWC, RL, RS, OD, SD, V, G**.

| System               | Pipes | Fittings | Accessories |
| -------------------- | ----- | -------- | ----------- |
| W                    | 84    | 75       | 4           |
| HW                   | 73    | 62       | 7           |
| HWS                  | 437   | 442      | 129         |
| HWR                  | 483   | 505      | 131         |
| DCW                  | 113   | 89       | 12          |
| HWC                  | 26    | 17       | 8           |
| RL                   | 48    | 38       | 0           |
| RS                   | 53    | 44       | 0           |
| OD                   | 82    | 89       | 0           |
| SD                   | 88    | 102      | 0           |
| V                    | 57    | 54       | 0           |
| G                    | 18    | 15       | 5           |
| D                    | 8     | 8        | 0           |
| Heating Water Return | 0     | 0        | 24          |

## Pipe BOM (by Material + Size)

| Qty | Material                                             | Size   | System abbreviations (top)              | Sample Element Unique IDs                                                                                                                     |
| --- | ---------------------------------------------------- | ------ | --------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------- |
| 623 | CU Solder (CU Solder x CS BW)\_Cerro CU              | 3/4"   | HWR (330), HWS (271), DCW (15), HWC (7) | `480841d7-0fae-4be6-b23e-1e49602d958d-0026c4e5; 480841d7-0fae-4be6-b23e-1e49602d958d-0026c4ef; 480841d7-0fae-4be6-b23e-1e49602d958d-0026cc3f` |
| 122 | CI No-Hub-Charlotte (Waste)\_Charlotte Cast Iron     | 6"     | SD (63), OD (59)                        | `03a870d1-d017-46ca-a989-83fa0499a00f-001d59fd; 7171e8c1-3c97-4fb7-bd60-45ed4aeb174e-001d5bf0; 403488bf-ff70-4574-9e5c-3a49f0b0084c-0020d981` |
| 112 | CU Solder (CU Solder x CS BW)\_Cerro CU              | 1/4"   | RL (48), HWS (32), HWR (30), RS (2)     | `73711411-5661-4051-97b9-57e064a832b3-0017d707; 402c417f-6712-48b7-95ea-ca9c1a831229-0017d901; d2b5030f-a476-46e8-8f0a-118aab782e24-00191f44` |
| 70  | CI No-Hub-Charlotte (Waste)\_Charlotte Cast Iron     | 3"     | V (26), W (22), SD (15), OD (7)         | `fe6b04d7-88a4-493e-a2dc-9b5919bf2cb0-001b8348; 1fcb79c2-086b-4af1-b1ce-6fcf8794087d-001c6862; 7171e8c1-3c97-4fb7-bd60-45ed4aeb174e-001d5f97` |
| 67  | CU Solder (CU Solder x CS BW)\_Cerro CU              | 2"     | DCW (20), HWR (19), HWS (17), HW (11)   | `3230a2b3-1b02-4759-8386-c8a2c2647df8-0026775d; eb1d32cb-4ad1-4e9e-8ec2-dc8c5bf9deea-00268454; eb1d32cb-4ad1-4e9e-8ec2-dc8c5bf9deea-00268595` |
| 67  | CU Solder (CU Solder x CS BW)\_Cerro CU              | 1 1/4" | HWS (34), HWR (33)                      | `30091d8c-3dc9-4172-9618-f3d556fb62d4-0029b537; 30091d8c-3dc9-4172-9618-f3d556fb62d4-0029b551; dce88e65-4bcc-4219-bcf2-45568eacef4c-0042f915` |
| 57  | CU Type L Hard_Solder Plain_Cerro CU                 | 1"     | DCW (32), HW (21), HWC (4)              | `eb1d32cb-4ad1-4e9e-8ec2-dc8c5bf9deea-0026846a; eb1d32cb-4ad1-4e9e-8ec2-dc8c5bf9deea-00268517; 0f248294-40f4-4aee-814d-9da8cde12e4f-00269d07` |
| 56  | CU Solder (CU Solder x CS BW)\_Cerro CU              | 1"     | HWS (26), HWR (23), HWC (7)             | `ed46883a-a345-441e-85c4-3db546954066-0026d155; ed46883a-a345-441e-85c4-3db546954066-0026d182; ed46883a-a345-441e-85c4-3db546954066-0026d2c3` |
| 51  | CI No-Hub-Charlotte (Waste)\_Charlotte Cast Iron     | 2"     | W (33), V (18)                          | `b0d6240a-4372-4e36-bb47-489629874041-001c6282; 2d42db30-5836-4d6e-bf40-8ff5dbeda621-002398fa; 7bc108dc-6edc-4ee2-9e79-128e7a362a8b-00239d1c` |
| 49  | CU Solder (CU Solder x CS BW)\_Cerro CU              | 5/8"   | RS (49)                                 | `402c417f-6712-48b7-95ea-ca9c1a831229-0017d902; d2b5030f-a476-46e8-8f0a-118aab782e24-00191f70; d2b5030f-a476-46e8-8f0a-118aab782e24-00192026` |
| 47  | Carbon Steel Buttweld (CU Solder x CS BW)\_CS Sch 40 | 3"     | HWR (24), HWS (23)                      | `94f68a0b-7314-437f-9aa7-43d1780c3599-00199f35; 94f68a0b-7314-437f-9aa7-43d1780c3599-00199f53; 94f68a0b-7314-437f-9aa7-43d1780c3599-00199f6d` |
| 38  | CU Type L Hard_Solder Plain_Cerro CU                 | 1/2"   | HW (12), DCW (12), D (8), HWC (6)       | `0f248294-40f4-4aee-814d-9da8cde12e4f-00269d76; 0f248294-40f4-4aee-814d-9da8cde12e4f-00269da3; 0f248294-40f4-4aee-814d-9da8cde12e4f-00269f96` |
| 33  | Carbon Steel Buttweld (CU Solder x CS BW)\_CS Sch 40 | 4"     | HWR (17), HWS (16)                      | `4cd024f7-5dfa-456a-aaff-d2606f0739f8-00193509; ad3d4fae-4c45-4ab3-9016-4292830e3842-0026f9c4; ad3d4fae-4c45-4ab3-9016-4292830e3842-0026fd02` |
| 26  | CU Type L Hard_Solder Plain_Cerro CU                 | 2"     | DCW (14), HW (12)                       | `eb1d32cb-4ad1-4e9e-8ec2-dc8c5bf9deea-002685a1; eb1d32cb-4ad1-4e9e-8ec2-dc8c5bf9deea-002687c8; 3149dd92-a867-41bc-9fbe-55383ffa6fe8-00268a18` |
| 22  | CU Type L Hard_Solder Plain_Cerro CU                 | 3/4"   | DCW (14), HW (7), HWC (1)               | `bc2e3ef3-4b83-44de-9be4-31a0b5d58678-00263460; 3149dd92-a867-41bc-9fbe-55383ffa6fe8-00268ab5; ed46883a-a345-441e-85c4-3db546954066-0026d086` |
| 21  | CI No-Hub-Charlotte (Waste)\_Charlotte Cast Iron     | 8"     | OD (14), SD (7)                         | `7171e8c1-3c97-4fb7-bd60-45ed4aeb174e-001d6066; 7171e8c1-3c97-4fb7-bd60-45ed4aeb174e-001d6154; 403488bf-ff70-4574-9e5c-3a49f0b0084c-0020d907` |
| 19  | Carbon Steel Buttweld (CU Solder x CS BW)\_CS Sch 40 | 6"     | HWS (16), HWR (3)                       | `4cd024f7-5dfa-456a-aaff-d2606f0739f8-00193453; 9df42d81-d43c-43ca-af0b-23432988152d-0026004d; a99395a5-571e-40fc-9178-eb5e0759ded9-0058871e` |
| 11  | CU Type L Hard_Solder Plain_Cerro CU                 | 1 1/2" | W (11)                                  | `5599cb40-a442-4ac0-bde3-d9d92f2f67fe-00a8b16a; 5599cb40-a442-4ac0-bde3-d9d92f2f67fe-00a8b175; 5599cb40-a442-4ac0-bde3-d9d92f2f67fe-00a8b1b4` |
| 10  | CI No-Hub-Charlotte (Waste)\_Charlotte Cast Iron     | 4"     | W (6), V (4)                            | `65c10e3c-1a97-4be0-92dd-dfefb07e0595-0055baff; a4c9024a-5e83-4fce-b5f4-7dfac0a66690-005fa738; a4c9024a-5e83-4fce-b5f4-7dfac0a66690-005fa740` |
| 8   | CI No-Hub-Charlotte (Vent)\_Charlotte Cast Iron      | 2"     | V (8)                                   | `92e22fcf-8585-4110-8ae6-3599490b554d-0087f53b; 92e22fcf-8585-4110-8ae6-3599490b554d-0087f541; 92e22fcf-8585-4110-8ae6-3599490b554d-0087f566` |
| 7   | Copper                                               | 3/4"   | DCW (4), W (3)                          | `be4a15aa-bd18-4c0d-a9d1-5c6333a350c8-000f0361; be4a15aa-bd18-4c0d-a9d1-5c6333a350c8-000f03df; be4a15aa-bd18-4c0d-a9d1-5c6333a350c8-000f03e1` |
| 6   | Steel                                                | ?      | HWR (4), G (2)                          | `a94302b2-3835-40ed-8eb3-c93a88d96072-00a75ee6; a94302b2-3835-40ed-8eb3-c93a88d96072-00a77a8a; a0dfc82c-86c9-4b7a-b5f4-4e44293cb0e1-00a7e525` |
| 5   | Carbon Steel                                         | 2 1/2" | G (5)                                   | `a5fe8dc7-c70f-47bc-a389-45af80483ec9-00237926; 60ed2d8c-3943-4e8a-a334-fd947d5d9a5a-00255177; eb1d32cb-4ad1-4e9e-8ec2-dc8c5bf9deea-00268342` |
| 5   | Carbon Steel                                         | 4"     | G (5)                                   | `a5fe8dc7-c70f-47bc-a389-45af80483ec9-00238a1f; 2d42db30-5836-4d6e-bf40-8ff5dbeda621-00239477; 2d42db30-5836-4d6e-bf40-8ff5dbeda621-002394f3` |
| 5   | Copper                                               | 2"     | HW (5)                                  | `4c1f1a73-7fb0-470d-bdbc-d67bb8f795fd-0026b156; 8f97c008-0802-4959-ac45-354facb728ba-0026b57c; 480841d7-0fae-4be6-b23e-1e49602d958d-0026cb60` |
| 5   | CU Type L Hard_Solder Plain_Cerro CU                 | 1 1/4" | HW (5)                                  | `07742f53-2c97-4b30-bfdf-6995fd6dc375-002f8de0; a34244e8-e883-4428-9031-850dcb9c8096-006af95d; a34244e8-e883-4428-9031-850dcb9c8096-006af995` |
| 4   | CI No-Hub-Charlotte (Waste)\_Charlotte Cast Iron     | 1 1/2" | W (4)                                   | `7bc108dc-6edc-4ee2-9e79-128e7a362a8b-00239e3d; 7bc108dc-6edc-4ee2-9e79-128e7a362a8b-00239e5c; 147fc297-6ab0-4116-85c4-dc0f6549fc92-0023a3bf` |
| 4   | Polyvinyl Chloride - Rigid                           | 6"     | SD (2), OD (2)                          | `e972aede-cb9b-4b99-bdc2-8e9d16508dde-00564d04; e972aede-cb9b-4b99-bdc2-8e9d16508dde-00564d3b; 3a16cd8e-52ed-43a7-bb76-86b922e12fb1-00827450` |
| 4   | Carbon Steel                                         | 2"     | G (4)                                   | `a94302b2-3835-40ed-8eb3-c93a88d96072-00a773de; a94302b2-3835-40ed-8eb3-c93a88d96072-00a779d8; a94302b2-3835-40ed-8eb3-c93a88d96072-00a77a8c` |
| 3   | Copper                                               | 1"     | W (2), HWC (1)                          | `be4a15aa-bd18-4c0d-a9d1-5c6333a350c8-000f03db; be4a15aa-bd18-4c0d-a9d1-5c6333a350c8-000f03dd; ed46883a-a345-441e-85c4-3db546954066-0026cffd` |
| 3   | Charlotte PVC Sch40 DWV (Waste)\_Charlotte PVC Sch40 | 3"     | W (3)                                   | `062b0325-31d7-4500-b39f-4b774cce1ab7-0023579f; 062b0325-31d7-4500-b39f-4b774cce1ab7-002357ee; e30c8331-e8aa-492d-b524-f3857fa313d0-002680fa` |
| 2   | Carbon Steel                                         | 3"     | G (2)                                   | `a5fe8dc7-c70f-47bc-a389-45af80483ec9-002389cc; a5fe8dc7-c70f-47bc-a389-45af80483ec9-00238a06`                                                |
| 2   | CU Type L Hard_Solder Plain_Cerro CU                 | 2 1/2" | DCW (2)                                 | `6d40dbc2-d5df-4bde-9364-0f5d17408ccb-0026a347; 350256ae-a8ae-47b8-90d6-3044512d4668-006aebda`                                                |
| 2   | <By Category>                                        | 7/8"   | HWS (2)                                 | `73a5b113-a3ac-42fe-bb86-3e10f3a8dd2e-00a36ec8; 4f78eb10-cc0b-4acc-be7e-3dc3c056b536-00a4772a`                                                |
| 2   | CU Solder (CU Solder x CS BW)\_Cerro CU              | 1/2"   | RS (2)                                  | `807e9bb8-d455-4985-8554-41ead0fea014-00a3aa80; 807e9bb8-d455-4985-8554-41ead0fea014-00a3abf5`                                                |
| 1   | CI NH Charlotte (Waste)\_                            | 8"     | SD (1)                                  | `39aabfaa-0937-4378-baca-7f67bfb648a3-0021dfe8`                                                                                               |
| 1   | CI No-Hub-Charlotte (Vent)\_Charlotte Cast Iron      | 4"     | V (1)                                   | `92e22fcf-8585-4110-8ae6-3599490b554d-0087feb9`                                                                                               |

## Fitting BOM (by Family + Nominal Size)

Sorted by quantity (descending).

| Qty | Family                                                      | Nominal size       | System abbreviations (top)    | Sample Element Unique ID                                                                       | Sample Item # |
| --- | ----------------------------------------------------------- | ------------------ | ----------------------------- | ---------------------------------------------------------------------------------------------- | ------------- |
| 218 | Nibco CU 607 90 Elbow Close Rough C x C                     | 3/4"               | HWR (109), HWS (89), DCW (12) | `bc2e3ef3-4b83-44de-9be4-31a0b5d58678-00263483; 480841d7-0fae-4be6-b23e-1e49602d958d-0026c531` | a-138, a-140  |
| 124 | Cello CU WP33 Union CxC                                     | 3/4"               | HWR (90), HWS (34)            | `ac9cd2f6-d61a-4e69-b7c6-b8c616e22792-00a25b5b; ac9cd2f6-d61a-4e69-b7c6-b8c616e22792-00a2649e` | —             |
| 73  | Bend - PVC - Sch 40 - DWV                                   | ?                  | OD (30), SD (21), V (14)      | `7171e8c1-3c97-4fb7-bd60-45ed4aeb174e-001d6160; 7171e8c1-3c97-4fb7-bd60-45ed4aeb174e-001d618d` | —             |
| 72  | Weldbend CS Sch40 Shop Weld Gap 0_125                       | 3"                 | HWR (38), HWS (34)            | `de428ac8-8c2f-4354-9472-c33b05c6589d-00a17359; de428ac8-8c2f-4354-9472-c33b05c6589d-00a17363` | —             |
| 62  | Nibco CU 611 Reducing Tee C x C x C                         | 3/4"x3/4"x1/4"     | HWS (32), HWR (30)            | `ac9cd2f6-d61a-4e69-b7c6-b8c616e22792-00a2640f; ac9cd2f6-d61a-4e69-b7c6-b8c616e22792-00a265b9` | —             |
| 58  | Weldbend CS Sch40 Shop Weld Gap 0_125                       | 4"                 | HWR (32), HWS (26)            | `3f8cb8ac-636f-46ae-bc09-232a1dd2b6d3-0092c46d; de428ac8-8c2f-4354-9472-c33b05c6589d-00a172fa` | a-272         |
| 52  | Anaco-Husky SS-304 No-Hub Coupling NH x NH                  | ?                  | SD (29), OD (23)              | `041a7005-22ad-4947-bed6-22a7209f8b15-004759cf; 041a7005-22ad-4947-bed6-22a7209f8b15-004759d4` | —             |
| 42  | Weldbend CS Sch40 Shop Weld Gap 0_125                       | 6"                 | HWS (37), HWR (5)             | `3f634c44-0d62-4db4-b3a3-8e53d1589f53-008f8a53; 3f8cb8ac-636f-46ae-bc09-232a1dd2b6d3-0092c472` | a-230, a-273  |
| 37  | Nibco CU 607 90 Elbow Close Rough C x C                     | ?                  | RL (37)                       | `d2b5030f-a476-46e8-8f0a-118aab782e24-00191f52; d2b5030f-a476-46e8-8f0a-118aab782e24-0019204c` | a-63, a-66    |
| 37  | Nibco CU 607-LT 90 Elbow Long Radius C x C                  | ?                  | RS (37)                       | `d2b5030f-a476-46e8-8f0a-118aab782e24-00191f80; d2b5030f-a476-46e8-8f0a-118aab782e24-0019202e` | a-64, a-65    |
| 37  | Nibco CU 607 90 Elbow Close Rough C x C                     | 2"                 | DCW (16), HW (15), HWR (3)    | `eb1d32cb-4ad1-4e9e-8ec2-dc8c5bf9deea-002683e5; eb1d32cb-4ad1-4e9e-8ec2-dc8c5bf9deea-002684b9` | —             |
| 35  | Weldbend CS Sch40 Shop Weld Gap 0_125                       | ?                  | HWR (20), HWS (15)            | `0fad93c3-8f66-4a29-8c67-d68b6438acb0-008df32a; 0fad93c3-8f66-4a29-8c67-d68b6438acb0-008df32e` | a-231         |
| 30  | Nibco CU 600 RS Coupling C x C                              | 1/4"               | HWR (29), HWS (1)             | `ac9cd2f6-d61a-4e69-b7c6-b8c616e22792-00a26773; ac9cd2f6-d61a-4e69-b7c6-b8c616e22792-00a26b00` | —             |
| 29  | Nibco CU 607 90 Elbow Close Rough C x C                     | 1"                 | DCW (10), HW (8), HWC (6)     | `eb1d32cb-4ad1-4e9e-8ec2-dc8c5bf9deea-0026869e; 1dd50275-0c46-4395-bb13-d3273488dc86-0026be71` | —             |
| 22  | Anaco-Husky SS-304 No-Hub Coupling NH x NH                  | 2"                 | V (16), W (6)                 | `92e22fcf-8585-4110-8ae6-3599490b554d-0087f555; 92e22fcf-8585-4110-8ae6-3599490b554d-0087f563` | —             |
| 21  | Elbow - Generic                                             | ?                  | V (6), W (6), DCW (3)         | `eb1d32cb-4ad1-4e9e-8ec2-dc8c5bf9deea-0026830f; eb1d32cb-4ad1-4e9e-8ec2-dc8c5bf9deea-0026838c` | —             |
| 21  | Nibco CU 607 90 Elbow Close Rough C x C                     | 1/2"               | D (7), DCW (6), HW (6)        | `0f248294-40f4-4aee-814d-9da8cde12e4f-00269ed9; 0f248294-40f4-4aee-814d-9da8cde12e4f-00269ffa` | —             |
| 20  | Nibco CU 607 90 Elbow Close Rough C x C                     | 1-1/4"             | HWS (9), HWR (8), HW (3)      | `a34244e8-e883-4428-9031-850dcb9c8096-006af927; a34244e8-e883-4428-9031-850dcb9c8096-006af998` | a-179, a-180  |
| 20  | Nibco CU 600 RS Coupling C x C                              | 3/4"               | HWS (14), HWR (6)             | `de428ac8-8c2f-4354-9472-c33b05c6589d-00a17b83; de428ac8-8c2f-4354-9472-c33b05c6589d-00a17b94` | —             |
| 17  | Weldbend CS Sch40 90 Long Radius Elbow BWxBW                | 4"                 | HWR (11), HWS (6)             | `dbdbde1b-228a-47c9-8b85-111ddca2a718-00a3c98a; dbdbde1b-228a-47c9-8b85-111ddca2a718-00a3cba1` | a-268, a-200  |
| 16  | nibco cu 611 tee cxcxc                                      | 2"x2"x3/4"         | DCW (5), HWS (3), HWR (3)     | `350256ae-a8ae-47b8-90d6-3044512d4668-006aea42; 350256ae-a8ae-47b8-90d6-3044512d4668-006aeac0` | —             |
| 16  | Nibco CU 606 45 Elbow C x C                                 | 1"                 | HWS (8), HWR (8)              | `6bd51da1-6139-49ad-974f-33bb319dfa90-00a20b91; 6bd51da1-6139-49ad-974f-33bb319dfa90-00a20b9b` | —             |
| 15  | Cap - Generic                                               | ?                  | OD (9), SD (6)                | `f2d23770-f56f-4e54-8aab-435b7ed291b0-0020e820; f2d23770-f56f-4e54-8aab-435b7ed291b0-0020ebed` | —             |
| 15  | nibco cu 611 tee cxcxc                                      | 1"x1"x3/4"         | HWS (7), HWR (7), HWC (1)     | `3aefd7bf-69e7-4b43-8f23-b9837c57671c-00a27ad0; 3aefd7bf-69e7-4b43-8f23-b9837c57671c-00a27cce` | —             |
| 14  | Wye Combination with 8th Bend - PVC - Sch 40 - DWV          | ?                  | OD (9), SD (5)                | `03a870d1-d017-46ca-a989-83fa0499a00f-001d5a20; 7171e8c1-3c97-4fb7-bd60-45ed4aeb174e-001d5bbd` | —             |
| 14  | Weldbend CS Sch40 90 Long Radius Elbow BWxBW                | 6"                 | HWS (13), HWR (1)             | `6cb8496b-77cc-4b65-abc6-45ec1e70a069-0068d281; a94302b2-3835-40ed-8eb3-c93a88d96072-00a748a9` | a-203, a-263  |
| 14  | Anaco-Husky SS-304 No-Hub Coupling NH x NH                  | 4"                 | W (12), V (2)                 | `92e22fcf-8585-4110-8ae6-3599490b554d-0087f545; 92e22fcf-8585-4110-8ae6-3599490b554d-0087f547` | —             |
| 13  | Wye 45 Deg Reducing - PVC - Sch 40 - DWV                    | ?                  | OD (5), SD (5), W (3)         | `403488bf-ff70-4574-9e5c-3a49f0b0084c-0020d9e4; f2d23770-f56f-4e54-8aab-435b7ed291b0-0020e603` | —             |
| 13  | Weldbend CS Sch40 90 Long Radius Elbow BWxBW                | 3"                 | HWR (7), HWS (6)              | `3ece6670-de8e-4875-b97b-0def08301fe6-0092c62b; de428ac8-8c2f-4354-9472-c33b05c6589d-00a19ff0` | a-279, a-199  |
| 13  | Nibco CU 606 45 Elbow C x C                                 | 1-1/4"             | HWR (7), HWS (6)              | `a3d07ba4-5cc2-4b3b-847f-4c4f8e8347f1-0093c297; a3d07ba4-5cc2-4b3b-847f-4c4f8e8347f1-0093c29b` | a-174, a-175  |
| 13  | Nibco CU 600 RS Coupling C x C                              | 1-1/4"             | HWS (7), HWR (6)              | `de428ac8-8c2f-4354-9472-c33b05c6589d-00a17bfb; de428ac8-8c2f-4354-9472-c33b05c6589d-00a17c4b` | —             |
| 13  | nibco cu 611 tee cxcxc                                      | 1-1/4"x1-1/4"x3/4" | HWR (7), HWS (6)              | `3aefd7bf-69e7-4b43-8f23-b9837c57671c-00a2869e; 3aefd7bf-69e7-4b43-8f23-b9837c57671c-00a286cf` | —             |
| 12  | nibco cu 611 tee cxcxc                                      | 1"x1"x1/2"         | HW (6), DCW (6)               | `350256ae-a8ae-47b8-90d6-3044512d4668-006aef64; 350256ae-a8ae-47b8-90d6-3044512d4668-006aefce` | —             |
| 12  | Nibco CU 617 Tube Cap C                                     | 1/2"               | DCW (6), HW (6)               | `350256ae-a8ae-47b8-90d6-3044512d4668-006af1bf; 350256ae-a8ae-47b8-90d6-3044512d4668-006af1f0` | —             |
| 12  | Nibco CU 600 RS Coupling C x C                              | 2"                 | HWS (6), HWR (5), HW (1)      | `de428ac8-8c2f-4354-9472-c33b05c6589d-00a17b2e; d3f66cdb-3d0d-43f5-808a-25261f84fab5-00a34128` | —             |
| 12  | Weldbend CS Sch40 45 Long Radius Elbow BWxBW                | 3"                 | HWS (6), HWR (6)              | `de428ac8-8c2f-4354-9472-c33b05c6589d-00a19f6b; de428ac8-8c2f-4354-9472-c33b05c6589d-00a1a01e` | —             |
| 11  | Coupling - PVC - Sch 40 - DWV                               | ?                  | W (11)                        | `df44ee18-52b2-425b-9757-9b8f3a375479-001c5b7d; b0d6240a-4372-4e36-bb47-489629874041-001c624e` | —             |
| 11  | Tee - Generic                                               | ?                  | W (6), SD (3), OD (1)         | `53d7053e-859f-48d2-b625-6f6d049c4081-004c0103; 53d7053e-859f-48d2-b625-6f6d049c4081-004c81a3` | —             |
| 8   | Elbow - Threaded - MI - Class 150                           | ?                  | G (8)                         | `a5fe8dc7-c70f-47bc-a389-45af80483ec9-002389dc; 2d42db30-5836-4d6e-bf40-8ff5dbeda621-0023947f` | —             |
| 8   | Tee Reducing Vent - PVC - Sch 40 - DWV                      | ?                  | V (8)                         | `5b9945e7-6135-45ad-92b6-34673d3174fe-0027a036; 5b9945e7-6135-45ad-92b6-34673d3174fe-0027a187` | —             |
| 8   | Nibco CU 617 Tube Cap C                                     | 1"                 | DCW (6), HW (2)               | `00b40d52-3a7e-4df5-9f29-57de2e12773f-00506d18; 00b40d52-3a7e-4df5-9f29-57de2e12773f-00506e0f` | —             |
| 8   | vicatulic cs ips style 647-tt dielectric transition mptxmpt | 3/4"               | HWS (5), HWR (3)              | `dbdbde1b-228a-47c9-8b85-111ddca2a718-00a3f0b9; dbdbde1b-228a-47c9-8b85-111ddca2a718-00a3f82a` | —             |
| 8   | Nibco CU 603 Adapter C x F                                  | 3/4"               | HWS (5), HWR (3)              | `dbdbde1b-228a-47c9-8b85-111ddca2a718-00a3f42e; dbdbde1b-228a-47c9-8b85-111ddca2a718-00a3fb9e` | —             |
| 7   | Weldbend CS Sch40 90 Long Radius Elbow BWxBW                | ?                  | HWS (4), HWR (3)              | `94f68a0b-7314-437f-9aa7-43d1780c3599-0019a01e; 94f68a0b-7314-437f-9aa7-43d1780c3599-0019a020` | —             |
| 7   | Transition - Generic                                        | ?                  | SD (3), OD (2), HWC (1)       | `ed46883a-a345-441e-85c4-3db546954066-0026d006; 53d7053e-859f-48d2-b625-6f6d049c4081-004c816b` | —             |
| 7   | nibco cu 611 tee cxcxc                                      | 1"                 | DCW (5), HW (2)               | `00b40d52-3a7e-4df5-9f29-57de2e12773f-00506c88; 00b40d52-3a7e-4df5-9f29-57de2e12773f-00511632` | —             |
| 7   | Nibco CU 600 RS Coupling C x C                              | 1"                 | HWS (4), HWR (3)              | `de428ac8-8c2f-4354-9472-c33b05c6589d-00a17aea; de428ac8-8c2f-4354-9472-c33b05c6589d-00a17af2` | —             |
| 7   | Nibco CU 607 90 Elbow Close Rough C x C                     | 1-1/2"             | W (7)                         | `5599cb40-a442-4ac0-bde3-d9d92f2f67fe-00a8b17b; 5599cb40-a442-4ac0-bde3-d9d92f2f67fe-00a8b705` | —             |
| 6   | I_Elbow - Generic_v2024.1.101                               | ?                  | HW (4), DCW (2)               | `4c1f1a73-7fb0-470d-bdbc-d67bb8f795fd-0026b16c; 480841d7-0fae-4be6-b23e-1e49602d958d-0026cb76` | —             |
| 6   | Weldbend CS Sch40 Concentric Reducer BWxBW                  | 6"x4"              | HWS (5), HWR (1)              | `3f8cb8ac-636f-46ae-bc09-232a1dd2b6d3-0092bfb2; a0dfc82c-86c9-4b7a-b5f4-4e44293cb0e1-00a84e66` | a-266         |
| 6   | Weldbend CS Sch40 Shop Weld Gap 0_125                       | 2"                 | HWR (5), HWS (1)              | `de428ac8-8c2f-4354-9472-c33b05c6589d-00a1a0b8; d3f66cdb-3d0d-43f5-808a-25261f84fab5-00a34fef` | —             |
| 5   | Tee Reducing Sanitary - PVC - Sch 40 - DWV                  | ?                  | W (5)                         | `7bc108dc-6edc-4ee2-9e79-128e7a362a8b-00239d77; 7bc108dc-6edc-4ee2-9e79-128e7a362a8b-00239d9e` | —             |
| 5   | nibco cu 611 tee cxcxc                                      | 3/4"               | DCW (3), HWS (1), HWR (1)     | `9ef56eed-2d18-4ce4-a49c-28030c1bfd80-00285286; 9ef56eed-2d18-4ce4-a49c-28030c1bfd80-00285306` | —             |
| 5   | nibco cu 611 tee cxcxc                                      | 2"x2"x1"           | DCW (5)                       | `350256ae-a8ae-47b8-90d6-3044512d4668-006ae933; 350256ae-a8ae-47b8-90d6-3044512d4668-006ae964` | —             |
| 5   | Beck CS SchStd Nipple ERW Length 4 BWxMPT                   | 2"                 | HWR (3), HWS (2)              | `de428ac8-8c2f-4354-9472-c33b05c6589d-00a1a0bf; d3f66cdb-3d0d-43f5-808a-25261f84fab5-00a34ff6` | —             |
| 5   | Nibco CU 603 Adapter C x F                                  | 2"                 | HWR (3), HWS (2)              | `de428ac8-8c2f-4354-9472-c33b05c6589d-00a1a433; d3f66cdb-3d0d-43f5-808a-25261f84fab5-00a3536a` | —             |
| 5   | Nibco CU 606 45 Elbow C x C                                 | 3/4"               | HWR (4), HWS (1)              | `dbdbde1b-228a-47c9-8b85-111ddca2a718-00a3c77a; dbdbde1b-228a-47c9-8b85-111ddca2a718-00a403be` | —             |
| 4   | charlotte ci nh-12 eighth bend nhxnh                        | ?                  | SD (4)                        | `39aabfaa-0937-4378-baca-7f67bfb648a3-0021e184; 39aabfaa-0937-4378-baca-7f67bfb648a3-0021e195` | —             |
| 4   | Trap P - PVC - Sch 40 - DWV                                 | ?                  | W (4)                         | `4636832d-b857-49eb-af6d-79200eff9a95-00234b39; 4636832d-b857-49eb-af6d-79200eff9a95-00234bd2` | —             |
| 4   | Coupling Concentric Reducing - Threaded - MI - Class 150    | ?                  | G (4)                         | `c3cb7a17-a1f1-4ec2-b61b-75209fa47499-002550dd; c3cb7a17-a1f1-4ec2-b61b-75209fa47499-00255120` | —             |
| 4   | nibco cu 611 tee cxcxc                                      | 2"                 | HW (3), DCW (1)               | `3149dd92-a867-41bc-9fbe-55383ffa6fe8-00268a17; 6d40dbc2-d5df-4bde-9364-0f5d17408ccb-0026a5be` | —             |
| 4   | I_Transition - Generic_v2024.1.101                          | ?                  | HWS (2), HWR (1), D (1)       | `10fc9197-dba4-48b1-b785-cf0d661e9b43-00a28faa; 3b5e23d9-c6bc-4cea-aa5d-667eb219c9bb-00a4f080` | —             |
| 4   | Anvil FS Anvilet 3M FPT                                     | 3"x3/4"            | HWS (2), HWR (2)              | `dbdbde1b-228a-47c9-8b85-111ddca2a718-00a3f09f; dbdbde1b-228a-47c9-8b85-111ddca2a718-00a3f815` | —             |
| 4   | Weldbend CS Sch40 Concentric Reducer BWxBW                  | 4"x2"              | HWR (4)                       | `a0dfc82c-86c9-4b7a-b5f4-4e44293cb0e1-00a80c8a; a0dfc82c-86c9-4b7a-b5f4-4e44293cb0e1-00a81463` | —             |
| 3   | charlotte ci nh-50 blind plug nh                            | ?                  | SD (3)                        | `6caa1978-5b14-44f8-99b6-1b0d1591240a-00225f7b; ff49778c-d86d-4b42-9357-13e0977e5be0-002287c8` | —             |
| 3   | Charlotte CI NH 16 Short Sweep NH x NH                      | ?                  | SD (2), OD (1)                | `041a7005-22ad-4947-bed6-22a7209f8b15-00470e64; 63b403ac-258a-4ef3-ad4f-3c45a44f74ef-00567b90` | —             |
| 3   | Charlotte CI NH 12 Eighth Bend NH x NH                      | ?                  | SD (3)                        | `041a7005-22ad-4947-bed6-22a7209f8b15-00470e98; 63b403ac-258a-4ef3-ad4f-3c45a44f74ef-00567b5e` | —             |
| 3   | Charlotte CI NH 4 Quarter Bend NH x NH                      | 2"                 | W (2), V (1)                  | `92e22fcf-8585-4110-8ae6-3599490b554d-0087f52f; 92e22fcf-8585-4110-8ae6-3599490b554d-0087f583` | —             |
| 3   | Charlotte CI NH 28 Sanitary Tee NH x NH x NH                | 2"                 | V (3)                         | `92e22fcf-8585-4110-8ae6-3599490b554d-0087f565; 92e22fcf-8585-4110-8ae6-3599490b554d-0087f585` | —             |
| 3   | anaco-husky ss-304 series 2000 coupling nh x nh             | 6"                 | SD (3)                        | `8b21e571-53b8-4add-8703-42358ad9af02-0090d723; 8b21e571-53b8-4add-8703-42358ad9af02-0090d726` | —             |
| 3   | Nibco CU 611 Reducing Tee C x C x C                         | 1-1/4"x1-1/4"x3/4" | HWR (2), HWS (1)              | `73a5b113-a3ac-42fe-bb86-3e10f3a8dd2e-00a37112; 73a5b113-a3ac-42fe-bb86-3e10f3a8dd2e-00a375ba` | —             |
| 3   | vicatulic cs ips style 647-tt dielectric transition mptxmpt | 1"                 | HWS (2), HWR (1)              | `dbdbde1b-228a-47c9-8b85-111ddca2a718-00a4090d; dbdbde1b-228a-47c9-8b85-111ddca2a718-00a4111a` | —             |
| 3   | Nibco CU 603 Adapter C x F                                  | 1"                 | HWS (2), HWR (1)              | `dbdbde1b-228a-47c9-8b85-111ddca2a718-00a40c85; dbdbde1b-228a-47c9-8b85-111ddca2a718-00a4148e` | —             |
| 3   | Weldbend CS Sch40 Reducing Tee BWxBWxBW                     | 6"x6"x4"           | HWR (2), HWS (1)              | `a0dfc82c-86c9-4b7a-b5f4-4e44293cb0e1-00a818c2; a0dfc82c-86c9-4b7a-b5f4-4e44293cb0e1-00a84e9a` | —             |
| 2   | charlotte ci nh-4 quarter bend nhxnh                        | ?                  | SD (2)                        | `39aabfaa-0937-4378-baca-7f67bfb648a3-0021e063; 39aabfaa-0937-4378-baca-7f67bfb648a3-0021e247` | —             |
| 2   | charlotte ci nh-28 sanitary tee nhxnhxnh                    | 6"                 | SD (2)                        | `6caa1978-5b14-44f8-99b6-1b0d1591240a-00225ea5; 6caa1978-5b14-44f8-99b6-1b0d1591240a-00226099` | —             |
| 2   | charlotte ci nh-28 sanitary tee nhxnhxnh                    | ?                  | SD (2)                        | `ff49778c-d86d-4b42-9357-13e0977e5be0-00228596; ff49778c-d86d-4b42-9357-13e0977e5be0-00228675` | —             |
| 2   | Nibco CU 600 Reducing Coupling C x C                        | 2"x1"              | HW (2)                        | `480841d7-0fae-4be6-b23e-1e49602d958d-0026c614; 350256ae-a8ae-47b8-90d6-3044512d4668-006aecce` | —             |
| 2   | Charlotte CI NH 50 Blind Plug NH                            | ?                  | OD (1), SD (1)                | `041a7005-22ad-4947-bed6-22a7209f8b15-00470e46; 041a7005-22ad-4947-bed6-22a7209f8b15-00470e56` | —             |
| 2   | Charlotte CI NH 22 Reducing Combination NH x NH x NH        | ?                  | OD (1), SD (1)                | `63b403ac-258a-4ef3-ad4f-3c45a44f74ef-00567b30; 63b403ac-258a-4ef3-ad4f-3c45a44f74ef-00567b8c` | —             |
| 2   | Charlotte CI NH 40A Short Reducer NH x NH                   | ?                  | OD (1), SD (1)                | `63b403ac-258a-4ef3-ad4f-3c45a44f74ef-00567b32; 63b403ac-258a-4ef3-ad4f-3c45a44f74ef-00567b84` | —             |
| 2   | Charlotte CI NH 18 Long Sweep NH x NH                       | ?                  | OD (1), SD (1)                | `63b403ac-258a-4ef3-ad4f-3c45a44f74ef-00567b38; d6ec7dd8-9822-4a67-a992-9d721c7bd055-0058c881` | —             |
| 2   | Charlotte CI NH 4 Quarter Bend NH x NH                      | ?                  | OD (2)                        | `63b403ac-258a-4ef3-ad4f-3c45a44f74ef-00567b4a; 63b403ac-258a-4ef3-ad4f-3c45a44f74ef-00567b4c` | —             |
| 2   | nibco cu 611 tee cxcxc                                      | 1"x3/4"x3/4"       | HWS (1), HWR (1)              | `67f6f844-0bab-450b-9f74-44ebf9ec57fb-0091e84a; 67f6f844-0bab-450b-9f74-44ebf9ec57fb-0091e87c` | a-137, a-139  |
| 2   | Weldbend CS Sch40 Concentric Reducer BWxBW                  | 3"x2"              | HWS (1), HWR (1)              | `de428ac8-8c2f-4354-9472-c33b05c6589d-00a1a0b0; d3f66cdb-3d0d-43f5-808a-25261f84fab5-00a34fd8` | —             |
| 2   | Nibco CU 611 Reducing Tee C x C x C                         | 2"x1"x1"           | HWS (1), HWR (1)              | `de428ac8-8c2f-4354-9472-c33b05c6589d-00a1a7e1; de428ac8-8c2f-4354-9472-c33b05c6589d-00a1a88e` | —             |
| 2   | Nibco CU 611 Reducing Tee C x C x C                         | 2"x1-1/4"x1-1/4"   | HWS (1), HWR (1)              | `10fc9197-dba4-48b1-b785-cf0d661e9b43-00a28e53; 10fc9197-dba4-48b1-b785-cf0d661e9b43-00a290b7` | —             |
| 2   | Nibco CU 606-2 45 Fitting Elbow Ftg x C                     | 1-1/4"             | HWS (1), HWR (1)              | `73a5b113-a3ac-42fe-bb86-3e10f3a8dd2e-00a36c00; 3b5e23d9-c6bc-4cea-aa5d-667eb219c9bb-00a514ba` | —             |
| 2   | I_Elbow - Generic_v2024.1.101                               | 3/4"               | HWS (2)                       | `73a5b113-a3ac-42fe-bb86-3e10f3a8dd2e-00a36ed1; 4f78eb10-cc0b-4acc-be7e-3dc3c056b536-00a47732` | —             |
| 2   | Weldbend CS Sch40 45 Long Radius Elbow BWxBW                | 3"x3"              | HWR (2)                       | `807e9bb8-d455-4985-8554-41ead0fea014-00a39238; 807e9bb8-d455-4985-8554-41ead0fea014-00a3924b` | —             |
| 2   | Nibco CU 607 90 Elbow Close Rough C x C                     | 1/4"               | RS (2)                        | `807e9bb8-d455-4985-8554-41ead0fea014-00a3ab73; 807e9bb8-d455-4985-8554-41ead0fea014-00a3adaf` | —             |
| 2   | Nibco CU 607-LT 90 Elbow Long Radius C x C                  | 5/8"               | RS (2)                        | `807e9bb8-d455-4985-8554-41ead0fea014-00a3acc3; 807e9bb8-d455-4985-8554-41ead0fea014-00a3acc6` | —             |
| 2   | nibco cu 611 tee cxcxc                                      | 2"x2"x1-1/4"       | HWR (1), HWS (1)              | `d15853a3-11bf-4946-ab92-be85ddccc3c3-00a3b5d9; d15853a3-11bf-4946-ab92-be85ddccc3c3-00a3b64b` | —             |
| 2   | Nibco CU 606-2 45 Fitting Elbow Ftg x C                     | 2"                 | HWR (1), HWS (1)              | `d15853a3-11bf-4946-ab92-be85ddccc3c3-00a3b7c0; d15853a3-11bf-4946-ab92-be85ddccc3c3-00a3b854` | —             |
| 2   | Nibco CU 600 RS Coupling C x C                              | ?                  | HWS (1), HWR (1)              | `d15853a3-11bf-4946-ab92-be85ddccc3c3-00a3b8fb; d15853a3-11bf-4946-ab92-be85ddccc3c3-00a3b93f` | —             |
| 2   | Weldbend CS Sch40 45 Long Radius Elbow BWxBW                | 4"                 | HWS (1), HWR (1)              | `dbdbde1b-228a-47c9-8b85-111ddca2a718-00a3cf85; dbdbde1b-228a-47c9-8b85-111ddca2a718-00a3d5fd` | —             |
| 2   | Weldbend CS Sch40 Reducing Tee BWxBWxBW                     | 4"x4"x3"           | HWS (1), HWR (1)              | `dbdbde1b-228a-47c9-8b85-111ddca2a718-00a3d104; dbdbde1b-228a-47c9-8b85-111ddca2a718-00a3d4ea` | —             |
| 2   | Weldbend CS Sch40 Reducing Tee BWxBWxBW                     | 3"x3"x2"           | HWS (1), HWR (1)              | `dbdbde1b-228a-47c9-8b85-111ddca2a718-00a3d704; dbdbde1b-228a-47c9-8b85-111ddca2a718-00a3e8ec` | —             |
| 2   | Anvil FS Anvilet 3M FPT                                     | 3"x1"              | HWS (1), HWR (1)              | `dbdbde1b-228a-47c9-8b85-111ddca2a718-00a408f0; dbdbde1b-228a-47c9-8b85-111ddca2a718-00a4110f` | —             |
| 2   | Anvil FS Anvilet 3M FPT                                     | 3"x1-1/4"          | HWS (1), HWR (1)              | `77b004e1-0ef0-4d95-852a-0f99f2db1cc9-00a43386; 77b004e1-0ef0-4d95-852a-0f99f2db1cc9-00a43e16` | —             |
| 2   | vicatulic cs ips style 647-tt dielectric transition mptxmpt | 1-1/4"             | HWS (1), HWR (1)              | `77b004e1-0ef0-4d95-852a-0f99f2db1cc9-00a4339a; 77b004e1-0ef0-4d95-852a-0f99f2db1cc9-00a43e3d` | —             |
| 2   | Nibco CU 603 Adapter C x F                                  | 1-1/4"             | HWS (1), HWR (1)              | `77b004e1-0ef0-4d95-852a-0f99f2db1cc9-00a43710; 77b004e1-0ef0-4d95-852a-0f99f2db1cc9-00a441b3` | —             |
| 2   | nibco cu 611 tee cxcxc                                      | 1-1/4"x1-1/4"x1"   | HWS (1), HWR (1)              | `4f78eb10-cc0b-4acc-be7e-3dc3c056b536-00a46d24; 4f78eb10-cc0b-4acc-be7e-3dc3c056b536-00a46d53` | —             |
| 2   | Anvil FS Sch STD Buttweld Weld-O-Let BE                     | 6"x3"              | HWS (1), HWR (1)              | `aa6b658e-7ce9-4de5-8af0-66769461f03b-00a52181; aa6b658e-7ce9-4de5-8af0-66769461f03b-00a522cd` | —             |
| 2   | Weldbend CS Sch40 Straight Tee BWxBWxBW                     | 6"                 | HWS (2)                       | `a94302b2-3835-40ed-8eb3-c93a88d96072-00a7b730; a0dfc82c-86c9-4b7a-b5f4-4e44293cb0e1-00a85c0b` | —             |
| 2   | Anvil FS Anvilet 3M FPT                                     | 4"x3/4"            | HWR (1), HWS (1)              | `a0dfc82c-86c9-4b7a-b5f4-4e44293cb0e1-00a83710; c00859db-9815-4921-8663-9aea08df6119-00a85d8d` | —             |
| 2   | Nibco CU 633-W Union C x C                                  | 3/4"               | HWR (1), HWS (1)              | `a0dfc82c-86c9-4b7a-b5f4-4e44293cb0e1-00a84235; a0dfc82c-86c9-4b7a-b5f4-4e44293cb0e1-00a84993` | —             |
| 2   | Anvil FS Anvilet 3M FPT                                     | 6"x3/4"            | HWS (2)                       | `c00859db-9815-4921-8663-9aea08df6119-00a86cae; c00859db-9815-4921-8663-9aea08df6119-00a873dd` | —             |
| 2   | Nibco CU 606 45 Elbow C x C                                 | 1-1/2"             | W (2)                         | `5599cb40-a442-4ac0-bde3-d9d92f2f67fe-00a8b77b; 5599cb40-a442-4ac0-bde3-d9d92f2f67fe-00a8b7e3` | —             |
| 1   | Weldbend CS Sch40 Straight Tee BWxBWxBW                     | ?                  | HWR (1)                       | `94f68a0b-7314-437f-9aa7-43d1780c3599-0019a10c`                                                | a-193         |
| 1   | Wye Combination with 8th Bend - PVC - Sch 40 - DWV          | 6"                 | OD (1)                        | `6caa1978-5b14-44f8-99b6-1b0d1591240a-00225fe1`                                                | —             |
| 1   | charlotte ci nh-50 blind plug nh                            | 6"                 | SD (1)                        | `6caa1978-5b14-44f8-99b6-1b0d1591240a-00226222`                                                | —             |
| 1   | Tee - Threaded - MI - Class 150                             | ?                  | G (1)                         | `a5fe8dc7-c70f-47bc-a389-45af80483ec9-00238a05`                                                | —             |
| 1   | Nibco CU 607 90 Elbow Close Rough C x C                     | 2-1/2"             | DCW (1)                       | `6d40dbc2-d5df-4bde-9364-0f5d17408ccb-0026a35e`                                                | —             |
| 1   | Tee Sanitary - PVC - Sch 40 - DWV                           | ?                  | V (1)                         | `131d131c-4e41-42d5-9432-d5131ed35c80-00284a42`                                                | —             |
| 1   | Charlotte CI NH 14 Sixteenth Bend NH x NH                   | ?                  | OD (1)                        | `041a7005-22ad-4947-bed6-22a7209f8b15-00470e6e`                                                | —             |
| 1   | Charlotte CI NH 4 Quarter Bend NH x NH                      | 6"                 | SD (1)                        | `041a7005-22ad-4947-bed6-22a7209f8b15-00470e92`                                                | —             |
| 1   | Nibco CU 600 Reducing Coupling C x C                        | 1"x1/2"            | HWC (1)                       | `00b40d52-3a7e-4df5-9f29-57de2e12773f-00511685`                                                | —             |
| 1   | anaco-husky ss-304 series 2000 coupling nh x nh             | ?                  | OD (1)                        | `63b403ac-258a-4ef3-ad4f-3c45a44f74ef-00567b7c`                                                | —             |
| 1   | Nibco CU 617 Tube Cap C                                     | 2"                 | DCW (1)                       | `350256ae-a8ae-47b8-90d6-3044512d4668-006ae8be`                                                | —             |
| 1   | nibco cu 611 tee cxcxc                                      | 2-1/2"x2-1/2"x1"   | DCW (1)                       | `350256ae-a8ae-47b8-90d6-3044512d4668-006aebd9`                                                | —             |
| 1   | nibco cu 611 tee cxcxc                                      | 1-1/4"             | HW (1)                        | `a34244e8-e883-4428-9031-850dcb9c8096-006af95c`                                                | —             |
| 1   | Charlotte CI NH 28 Sanitary Tee NH x NH x NH                | 4"                 | W (1)                         | `92e22fcf-8585-4110-8ae6-3599490b554d-0087f537`                                                | —             |
| 1   | Charlotte CI NH 50 Blind Plug NH                            | 4"                 | W (1)                         | `92e22fcf-8585-4110-8ae6-3599490b554d-0087f539`                                                | —             |
| 1   | Charlotte CI NH 22 Reducing Combination NH x NH x NH        | 4"x4"x2"           | V (1)                         | `92e22fcf-8585-4110-8ae6-3599490b554d-0087f559`                                                | —             |
| 1   | Weldbend CS Sch40 Concentric Reducer BWxBW                  | 4"x6"              | HWS (1)                       | `3f8cb8ac-636f-46ae-bc09-232a1dd2b6d3-0092c00d`                                                | a-269         |
| 1   | Uponor EP Q223 ProPEX Branch Multiport Tee PEXxPEXxPEXxPEX  | ?                  | —                             | `eafcfc35-b320-44e2-b080-795a6b8a1823-009fb453`                                                | —             |
| 1   | CLT PVC 502 Combination Wye Eight Bend Reducing HUBxHUBxHUB | ?                  | —                             | `eafcfc35-b320-44e2-b080-795a6b8a1823-009fefaf`                                                | —             |
| 1   | Weldbend CS Sch40 Straight Tee BWxBWxBW                     | 3"                 | HWS (1)                       | `de428ac8-8c2f-4354-9472-c33b05c6589d-00a19d26`                                                | a-341         |
| 1   | Nibco CU 611 Reducing Tee C x C x C                         | 1-1/4"x1"x3/4"     | HWS (1)                       | `73a5b113-a3ac-42fe-bb86-3e10f3a8dd2e-00a3734f`                                                | —             |
| 1   | Weldbend CS Sch40 Reducing Tee BWxBWxBW                     | ?                  | —                             | `807e9bb8-d455-4985-8554-41ead0fea014-00a399ad`                                                | —             |
| 1   | Nibco CU 600 Reducing Coupling C x C                        | 5/8"x1/2"          | RS (1)                        | `807e9bb8-d455-4985-8554-41ead0fea014-00a3ac59`                                                | —             |
| 1   | Nibco CU 600 RS Coupling C x C                              | 5/8"               | RS (1)                        | `807e9bb8-d455-4985-8554-41ead0fea014-00a3acd0`                                                | —             |
| 1   | Nibco CU 606 45 Elbow C x C                                 | 1/4"               | RL (1)                        | `807e9bb8-d455-4985-8554-41ead0fea014-00a3adb2`                                                | —             |
| 1   | I_Tee - Generic_v2024.1.101                                 | ?                  | HWS (1)                       | `4f78eb10-cc0b-4acc-be7e-3dc3c056b536-00a476b4`                                                | —             |
| 1   | Weldbend CS Sch40 Straight Tee BWxBWxBW                     | 4"                 | HWS (1)                       | `a0dfc82c-86c9-4b7a-b5f4-4e44293cb0e1-00a84d76`                                                | —             |
| 1   | Anvil FS Anvilet 3M FPT                                     | 6"x1"              | HWS (1)                       | `c00859db-9815-4921-8663-9aea08df6119-00a864fa`                                                | —             |
| 1   | nibco cu 611 tee cxcxc                                      | ?                  | —                             | `c00859db-9815-4921-8663-9aea08df6119-00a89a40`                                                | —             |
| 1   | Nibco CU 600 Reducing Coupling C x C                        | 1-1/2"x1"          | HWC (1)                       | `5599cb40-a442-4ac0-bde3-d9d92f2f67fe-00a8a0b4`                                                | —             |
| 1   | Weldbend CS Sch40 Cap BW                                    | 6"                 | HWR (1)                       | `5599cb40-a442-4ac0-bde3-d9d92f2f67fe-00a8acc2`                                                | —             |
| 1   | nibco cu 611 tee cxcxc                                      | 1-1/2"             | W (1)                         | `5599cb40-a442-4ac0-bde3-d9d92f2f67fe-00a8b237`                                                | —             |

## Accessory BOM (by Description + Size)

| Qty | Description                                | Size             | System abbreviations (top)  | Sample Element Unique ID                                                                       |
| --- | ------------------------------------------ | ---------------- | --------------------------- | ---------------------------------------------------------------------------------------------- |
| 253 | Cooper B_Line Fig B3690 Adj J Hanger       | 4"-4"            | —                           | `254d56e6-5b17-43a5-bb29-b016aa4cedbd-00a4b616; 254d56e6-5b17-43a5-bb29-b016aa4cedbd-00a4b619` |
| 156 | Galv-Stl XP-2 Express Round Duct Hanger    | Gripple Galv-Stl | —                           | `3cf6cd54-70a2-4748-89be-60203e005b79-008c58b9; 3cf6cd54-70a2-4748-89be-60203e005b79-008c5919` |
| 84  | Cooper B_Line Fig B3690 Adj J Hanger       | 5"-5"            | —                           | `254d56e6-5b17-43a5-bb29-b016aa4cedbd-00a4b64c; 254d56e6-5b17-43a5-bb29-b016aa4cedbd-00a4b650` |
| 69  | Fig_181 Adj Pipe Roll Galv Finish          | 8"-8"            | Heating Water Return (20)   | `254d56e6-5b17-43a5-bb29-b016aa4cedbd-00a4e7c4; 254d56e6-5b17-43a5-bb29-b016aa4cedbd-00a4e7cc` |
| 66  | S-595-Y Ball Valve                         | 3/4"-3/4"        | HWS (33), HWR (31), DCW (1) | `ac9cd2f6-d61a-4e69-b7c6-b8c616e22792-00a25c6c; ac9cd2f6-d61a-4e69-b7c6-b8c616e22792-00a267f8` |
| 62  | 351009SW_LX6BLL160 Pressure Gauge MPT      | 1/4"             | HWS (31), HWR (31)          | `ac9cd2f6-d61a-4e69-b7c6-b8c616e22792-00a25c92; ac9cd2f6-d61a-4e69-b7c6-b8c616e22792-00a26789` |
| 45  | Cooper B_Line Fig B3690 Adj J Hanger       | 6"-6"            | —                           | `254d56e6-5b17-43a5-bb29-b016aa4cedbd-00a4b80a; 254d56e6-5b17-43a5-bb29-b016aa4cedbd-00a4b811` |
| 31  | LF-CU LFS777S Wye Strainer CxC             | 3/4"-3/4"        | HWS (31)                    | `ac9cd2f6-d61a-4e69-b7c6-b8c616e22792-00a26349; ac9cd2f6-d61a-4e69-b7c6-b8c616e22792-00a26aec` |
| 31  | VG7443LT+72CHGA Control Valve Thrd         | 3/4"-3/4"        | HWR (30), HWS (1)           | `ac9cd2f6-d61a-4e69-b7c6-b8c616e22792-00a267de; ac9cd2f6-d61a-4e69-b7c6-b8c616e22792-00a26b0c` |
| 27  | Atom                                       | Atom             | —                           | `92e22fcf-8585-4110-8ae6-3599490b554d-00880174; 92e22fcf-8585-4110-8ae6-3599490b554d-00880175` |
| 26  | Galv-Stl Duct Trapeze Hanger               | Gripple Galv-Stl | —                           | `33ad7de6-4989-4d8e-bb40-f3af4214c648-008d46f6; 33ad7de6-4989-4d8e-bb40-f3af4214c648-008d472f` |
| 14  | 150# Hex Bolt Set                          | 4"-4"            | HWR (8), HWS (6)            | `a0dfc82c-86c9-4b7a-b5f4-4e44293cb0e1-00a80bbc; a0dfc82c-86c9-4b7a-b5f4-4e44293cb0e1-00a80835` |
| 14  | 150# RF Gasket 150-RG-A                    | 4"-4"            | HWR (8), HWS (6)            | `a0dfc82c-86c9-4b7a-b5f4-4e44293cb0e1-00a80bbe; a0dfc82c-86c9-4b7a-b5f4-4e44293cb0e1-00a80bc7` |
| 13  | CS 150# RF Slip-On Flange                  | 4"-4"            | HWR (7), HWS (6)            | `a94302b2-3835-40ed-8eb3-c93a88d96072-00a757c2; a0dfc82c-86c9-4b7a-b5f4-4e44293cb0e1-00a80bbc` |
| 10  | PL S288-HN Snap-Loc Spacer                 | Carlon Plastic   | —                           | `a80cf36f-fdf5-4dda-bb80-5d6be2ee07d4-00a0ae34; a80cf36f-fdf5-4dda-bb80-5d6be2ee07d4-00a0ae35` |
| 8   | P1000T-GR UniStrut Duct Support 1 5_8      | Unistrut Hanger  | —                           | `33ad7de6-4989-4d8e-bb40-f3af4214c648-008d8173; 33ad7de6-4989-4d8e-bb40-f3af4214c648-008d817a` |
| 8   | CS 150# RF WN Flange STD                   | 4"-4"            | HWS (4), HWR (4)            | `c00859db-9815-4921-8663-9aea08df6119-00a897da; c00859db-9815-4921-8663-9aea08df6119-00a897e7` |
| 6   | CS STD Pipe Floor Sleeve                   | Site Survey Work | —                           | `3f8cb8ac-636f-46ae-bc09-232a1dd2b6d3-00929818; 3f8cb8ac-636f-46ae-bc09-232a1dd2b6d3-00929875` |
| 4   | S_585_80_LF Ball Valve                     | 1"-1"            | HW (2), DCW (2)             | `4c1f1a73-7fb0-470d-bdbc-d67bb8f795fd-0026b313; ad561641-88a9-4045-9723-dbb29ab3a610-006afb30` |
| 4   | 2"                                         | 2"-2"            | DCW (2), G (2)              | `5599cb40-a442-4ac0-bde3-d9d92f2f67fe-00a89b7a; 5599cb40-a442-4ac0-bde3-d9d92f2f67fe-00a8a403` |
| 4   | 150# Hex Bolt Set                          | 3"-3"            | HWR (2), HWS (2)            | `8fb3aeb0-5033-4ef3-a4f4-bb657a1e79ea-00a21b41; 8fb3aeb0-5033-4ef3-a4f4-bb657a1e79ea-00a21b9a` |
| 4   | CS 150# RF WN Flange STD                   | 3"-3"            | HWR (2), HWS (2)            | `8fb3aeb0-5033-4ef3-a4f4-bb657a1e79ea-00a21b8c; 8fb3aeb0-5033-4ef3-a4f4-bb657a1e79ea-00a21b99` |
| 4   | S-595-Y Ball Valve                         | 1 1/4"-1 1/4"    | HWS (2), HWR (2)            | `72f8cf19-95e0-45f7-9143-77966f60f7f2-005f9e72; 30091d8c-3dc9-4172-9618-f3d556fb62d4-0029b551` |
| 4   | S-595-Y Ball Valve                         | 2"-2"            | DCW (2), HWS (1), HWR (1)   | `807e9bb8-d455-4985-8554-41ead0fea014-00a3a9bd; dbdbde1b-228a-47c9-8b85-111ddca2a718-00a3c8cb` |
| 4   | S_585_80_LF Ball Valve                     | 3/4"-3/4"        | DCW (2), HW (2)             | `e1ff9c18-92e0-4d3f-b41f-62aaf0d6e610-00a4a3ce; e1ff9c18-92e0-4d3f-b41f-62aaf0d6e610-00a4a5eb` |
| 4   | Fig_181 Adj Pipe Roll Galv Finish          | 10"-10"          | Heating Water Return (4)    | `254d56e6-5b17-43a5-bb29-b016aa4cedbd-00a4e7d7; 254d56e6-5b17-43a5-bb29-b016aa4cedbd-00a4e7dd` |
| 4   | LD-2022-3 Butterfly Valve 150 Lug          | 4"-4"            | HWS (2), HWR (2)            | `c00859db-9815-4921-8663-9aea08df6119-00a897e6; c00859db-9815-4921-8663-9aea08df6119-00a89919` |
| 3   | S_585_80_LF Ball Valve                     | 2"-2"            | HW (2), DCW (1)             | `00b40d52-3a7e-4df5-9f29-57de2e12773f-00511ff3; 350256ae-a8ae-47b8-90d6-3044512d4668-006aec3f` |
| 3   | Rec Flat Strap Hanger                      | Standard         | —                           | `33ad7de6-4989-4d8e-bb40-f3af4214c648-008d816d; 78f33fe8-c8b2-4638-9b4b-1401b53b3af2-008da96a` |
| 3   | Cooper B_Line Fig B3690 Adj J Hanger       | 1/2"-1/2"        | —                           | `254d56e6-5b17-43a5-bb29-b016aa4cedbd-00a4b5f6; 254d56e6-5b17-43a5-bb29-b016aa4cedbd-00a4b5f9` |
| 3   | Cooper B_Line Fig B3690 Adj J Hanger       | 3/4"-3/4"        | —                           | `254d56e6-5b17-43a5-bb29-b016aa4cedbd-00a4b5fc; 254d56e6-5b17-43a5-bb29-b016aa4cedbd-00a4b600` |
| 2   | 2 1/2"                                     | 2 1/2"-2 1/2"    | G (2)                       | `60ed2d8c-3943-4e8a-a334-fd947d5d9a5a-00255177; 50bb2ca6-6c77-4a8b-b168-f1666efbc4a5-0029c2ad` |
| 2   | S_585_80_LF Ball Valve                     | 1/2"-1/2"        | HWC (2)                     | `4c1f1a73-7fb0-470d-bdbc-d67bb8f795fd-0026b341; 8f97c008-0802-4959-ac45-354facb728ba-0026b3cd` |
| 2   | 3/4"                                       | 3/4"-3/4"        | HWC (1), DCW (1)            | `ed46883a-a345-441e-85c4-3db546954066-0026d06d; a01048a7-daf7-4163-8a58-abb70c1e231d-00a8bcc9` |
| 2   | 0209LY Fixture Support NH                  | 4"-4"-4"-2"-2"   | W (2)                       | `92e22fcf-8585-4110-8ae6-3599490b554d-0087f549; 92e22fcf-8585-4110-8ae6-3599490b554d-0087f551` |
| 2   | 0210DY_M54_XX Adj Fixture Support Size 4   | 4"-4"-4"-4"-2"   | W (2)                       | `92e22fcf-8585-4110-8ae6-3599490b554d-0087f54d; 92e22fcf-8585-4110-8ae6-3599490b554d-0087f545` |
| 2   | DI LD-2000-3 Butterfly Valve 150 Lug       | 3"-3"            | HWR (1), HWS (1)            | `8fb3aeb0-5033-4ef3-a4f4-bb657a1e79ea-00a21b8c; 8fb3aeb0-5033-4ef3-a4f4-bb657a1e79ea-00a21bb7` |
| 2   | Check Valve Fig-383                        | 4"-4"            | HWR (2)                     | `a0dfc82c-86c9-4b7a-b5f4-4e44293cb0e1-00a80bc7; a0dfc82c-86c9-4b7a-b5f4-4e44293cb0e1-00a84507` |
| 1   | 4"                                         | 4"-4"            | G (1)                       | `c3cb7a17-a1f1-4ec2-b61b-75209fa47499-00255061`                                                |
| 1   | S_585_80_LF Ball Valve                     | 1 1/4"-1 1/4"    | HW (1)                      | `a34244e8-e883-4428-9031-850dcb9c8096-006af95d`                                                |
| 1   | Valve - Circuit Setter (BCER)              | 1/2"-1/2"        | HWC (1)                     | `8f97c008-0802-4959-ac45-354facb728ba-0026b3ec`                                                |
| 1   | 1/2"                                       | 1/2"-1/2"        | HWC (1)                     | `8f97c008-0802-4959-ac45-354facb728ba-0026b39b`                                                |
| 1   | 1"                                         | 1"-1"            | HWC (1)                     | `ed46883a-a345-441e-85c4-3db546954066-0026d182`                                                |
| 1   | Valve - Circuit Setter (BCER)              | 1"-1"            | HWC (1)                     | `ed46883a-a345-441e-85c4-3db546954066-0026d155`                                                |
| 1   | RP Reduced Pressure Principle Assembly     | 3/4"-3/4"        | DCW (1)                     | `31bb7939-b452-4297-93c7-79113a773c59-00287b90`                                                |
| 1   | LD 7085 Butterfly Valve Bare Class 150 Lug | 12"-12"          | —                           | `dffae2ca-1359-4af4-af43-3157b112dc78-009c9d2a`                                                |
| 1   | Air Separator Grooved Less Strainer        | 6"-6"-2"-1 1/2"  | —                           | `a94302b2-3835-40ed-8eb3-c93a88d96072-00a7aeda`                                                |
| 1   | S-595-Y Ball Valve                         | 1"-1"            | HWS (1)                     | `c00859db-9815-4921-8663-9aea08df6119-00a864e9`                                                |
| 1   | LD-2022-3 Butterfly Valve 150 Lug          | 8"-8"            | —                           | `c00859db-9815-4921-8663-9aea08df6119-00a898c3`                                                |

## Connectivity summary

- **`Connection connected object ID-1` … `-4`** on pipe rows (stable indices **32–35** in this export) reference
  other Revit elements by `UniqueId`.
- **Pipe connection endpoints (typed by primary UniqueId in each schedule):** to **pipes** ≈ 0, to **fittings** ≈ 2553, to **accessories** ≈ 4, other / unresolved ≈ 396 (connection cells that do not match a resolved primary id in these exports).
- Use these columns to trace **network topology** for spool or assembly grouping.

## Mock data in codebase

See `libs/fabui-design/viewer-3d/feature/src/lib/components/bom-panel/bom-mock-database.ts` —
`MOCK_BOM_ITEMS` includes representative **Westminster Pipe Demo** lines with real `Element Unique ID` values in `sourceModels` / `revitElementIds`.
