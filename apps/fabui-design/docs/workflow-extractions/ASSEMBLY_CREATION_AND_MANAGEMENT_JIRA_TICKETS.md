# Assembly Creation & Management — Published Jira Tickets

**Published:** 2026-04-10  
**Source:** `ASSEMBLY_CREATION_AND_MANAGEMENT_USER_STORIES.md`  
**Project:** FAB (`jira.trimble.tools/projects/FAB`)

---

## Published Tickets Table

| US    | Summary                                            | Jira Key | Type  | Priority | Epic    | Status  |
| ----- | -------------------------------------------------- | -------- | ----- | -------- | ------- | ------- |
| US-1  | Create Assembly with Prefix and Number             | FAB-316  | Story | Critical | FAB-112 | Backlog |
| US-2  | Assembly Creation Mode Part Isolation              | FAB-317  | Story | Critical | FAB-112 | Backlog |
| US-3  | Standard and Multi-Select in Creation Mode         | FAB-318  | Story | Critical | FAB-112 | Backlog |
| US-4  | Automatic Color Assignment                         | FAB-319  | Story | Critical | FAB-112 | Backlog |
| US-5  | Material Group Assignment During Assembly Creation | FAB-320  | Story | High     | FAB-112 | Backlog |
| US-6  | Assembly Information Display                       | FAB-321  | Story | High     | FAB-112 | Backlog |
| US-7  | View Assembly List and Cards                       | FAB-322  | Story | Critical | FAB-314 | Backlog |
| US-8  | Search and Filter Assembly List                    | FAB-323  | Story | High     | FAB-314 | Backlog |
| US-9  | Assembly Selection and Zoom-to-Fit                 | FAB-324  | Story | Critical | FAB-314 | Backlog |
| US-10 | Edit Existing Assembly                             | FAB-325  | Story | Critical | FAB-314 | Backlog |
| US-11 | Delete Assembly                                    | FAB-326  | Story | Critical | FAB-314 | Backlog |
| US-12 | Material Group Display on Assembly Cards           | FAB-327  | Story | Medium   | FAB-314 | Backlog |
| US-13 | End-to-End Selection (Shift Key)                   | FAB-328  | Story | Critical | FAB-315 | Backlog |
| US-14 | Sequential Part Selection (Tab / Shift+Tab)        | FAB-329  | Story | Critical | FAB-315 | Backlog |
| US-15 | Colorize Assemblies                                | FAB-330  | Story | High     | FAB-113 | Backlog |
| US-16 | Assembly Tags in 3D Viewer                         | FAB-331  | Story | High     | FAB-113 | Backlog |
| US-17 | Assembly vs Parts Selection Mode                   | FAB-332  | Story | High     | FAB-113 | Backlog |
| US-18 | Visual Bounding Box Display                        | FAB-333  | Story | High     | FAB-113 | Backlog |
| US-19 | Import Assemblies from Revit                       | FAB-334  | Story | Critical | FAB-115 | Backlog |
| US-20 | Spike — Revit Write-Back Investigation             | FAB-335  | Story | Critical | FAB-115 | Backlog |
| US-21 | Push Assembly Changes to Revit (Corsa → Revit)     | FAB-336  | Story | Critical | FAB-115 | Backlog |

## Epics

| Epic                            | Jira Key | Status  | Stories                       |
| ------------------------------- | -------- | ------- | ----------------------------- |
| Defining assemblies (spooling)  | FAB-112  | Backlog | FAB-316 – FAB-321 (6 stories) |
| Assembly list and management UI | FAB-314  | Backlog | FAB-322 – FAB-327 (6 stories) |
| Advanced 3D selection mechanics | FAB-315  | Backlog | FAB-328 – FAB-329 (2 stories) |
| Assembly 3D viewer interaction  | FAB-113  | Backlog | FAB-330 – FAB-333 (4 stories) |
| Bidirectional Revit Sync        | FAB-115  | Backlog | FAB-334 – FAB-336 (3 stories) |

## Dependency Links

| Blocking Story  | Blocked Story   | Link   |
| --------------- | --------------- | ------ |
| FAB-316 (US-1)  | FAB-320 (US-5)  | Blocks |
| FAB-322 (US-7)  | FAB-323 (US-8)  | Blocks |
| FAB-316 (US-1)  | FAB-325 (US-10) | Blocks |
| FAB-320 (US-5)  | FAB-327 (US-12) | Blocks |
| FAB-334 (US-19) | FAB-327 (US-12) | Blocks |
| FAB-319 (US-4)  | FAB-330 (US-15) | Blocks |
| FAB-316 (US-1)  | FAB-333 (US-18) | Blocks |
| FAB-335 (US-20) | FAB-336 (US-21) | Blocks |
| FAB-334 (US-19) | FAB-336 (US-21) | Blocks |

## CSV

```csv
Summary,Issue Type,Jira Key,Priority,Story Points,Labels,Components,Epic Link
"Create Assembly with Prefix and Number",Story,FAB-316,Critical,5,"assembly-management,assembly-creation","Corsa UI","FAB-112"
"Assembly Creation Mode Part Isolation",Story,FAB-317,Critical,1,"assembly-management,assembly-creation","Corsa UI","FAB-112"
"Standard and Multi-Select in Creation Mode",Story,FAB-318,Critical,3,"assembly-management,assembly-creation","Corsa UI","FAB-112"
"Automatic Color Assignment",Story,FAB-319,Critical,1,"assembly-management,assembly-creation","Corsa UI","FAB-112"
"Material Group Assignment During Assembly Creation",Story,FAB-320,High,3,"assembly-management,assembly-creation","Corsa UI","FAB-112"
"Assembly Information Display",Story,FAB-321,High,1,"assembly-management,assembly-creation","Corsa UI","FAB-112"
"View Assembly List and Cards",Story,FAB-322,Critical,3,"assembly-management,assembly-list-ui","Corsa UI","FAB-314"
"Search and Filter Assembly List",Story,FAB-323,High,1,"assembly-management,assembly-list-ui","Corsa UI","FAB-314"
"Assembly Selection and Zoom-to-Fit",Story,FAB-324,Critical,1,"assembly-management,assembly-list-ui","Corsa UI","FAB-314"
"Edit Existing Assembly",Story,FAB-325,Critical,3,"assembly-management,assembly-list-ui","Corsa UI","FAB-314"
"Delete Assembly",Story,FAB-326,Critical,1,"assembly-management,assembly-list-ui","Corsa UI","FAB-314"
"Material Group Display on Assembly Cards",Story,FAB-327,Medium,1,"assembly-management,assembly-list-ui","Corsa UI","FAB-314"
"End-to-End Selection (Shift Key)",Story,FAB-328,Critical,5,"assembly-management,3d-selection","Corsa UI","FAB-315"
"Sequential Part Selection (Tab / Shift+Tab)",Story,FAB-329,Critical,5,"assembly-management,3d-selection","Corsa UI","FAB-315"
"Colorize Assemblies",Story,FAB-330,High,1,"assembly-management,3d-viewer-interaction","Corsa UI","FAB-113"
"Assembly Tags in 3D Viewer",Story,FAB-331,High,1,"assembly-management,3d-viewer-interaction","Corsa UI","FAB-113"
"Assembly vs Parts Selection Mode",Story,FAB-332,High,1,"assembly-management,3d-viewer-interaction","Corsa UI","FAB-113"
"Visual Bounding Box Display",Story,FAB-333,High,1,"assembly-management,3d-viewer-interaction","Corsa UI","FAB-113"
"Import Assemblies from Revit",Story,FAB-334,Critical,8,"assembly-management,revit-sync","Corsa UI","FAB-115"
"Spike — Revit Write-Back Investigation",Story,FAB-335,Critical,,"assembly-management,revit-sync,spike","Corsa UI","FAB-115"
"Push Assembly Changes to Revit (Corsa → Revit)",Story,FAB-336,Critical,8,"assembly-management,revit-sync","Corsa UI","FAB-115"
```
