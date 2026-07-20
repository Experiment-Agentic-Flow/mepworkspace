# Jira Epic Mapping

Maps user story document epics/categories to Jira epic keys in the FAB project (`jira.trimble.tools/projects/FAB`).

The `/story` agent populates and updates this file during generation. The `/publish` agent reads it to link stories to the correct Jira epic.

**Last Updated:** April 2026

---

## Assembly Creation & Management

| Doc Epic                        | Jira Epic                                                | Jira Key | Notes                                                                                         | Workflows                                        |
| ------------------------------- | -------------------------------------------------------- | -------- | --------------------------------------------------------------------------------------------- | ------------------------------------------------ |
| Defining assemblies (spooling)  | Defining assemblies (spooling)                           | FAB-112  | Core creation flow, material group assignment, info display (US-1 – US-6)                     | WF 3, 6, 5.1 (14 scenarios) — published to epic  |
| Assembly list and management UI | Assembly list and management UI                          | FAB-314  | List, search, edit, delete, zoom, material groups on cards (US-7 – US-12); split from FAB-112 | WF 1, 7, 8 (15 scenarios) — published to epic    |
| Advanced 3D selection mechanics | Advanced 3D selection mechanics                          | FAB-315  | Shift-click, Tab selection (US-13 – US-14); split from FAB-112                                | WF 4 (8 scenarios) — published to epic           |
| Assembly 3D viewer interaction  | Assembly 3D viewer interaction                           | FAB-113  | Colorize, tags, selection mode, bounding box (US-15 – US-18)                                  | WF 2, 5.2–5.4 (10 scenarios) — published to epic |
| Bidirectional Revit Sync        | Bi-Directional Assembly Synchronization & Data Integrity | FAB-115  | Import, write-back spike, and push to Revit (US-19 – US-21)                                   | WF 9 (5 scenarios) — published to epic           |

## Bill of Materials

| Doc Category        | Jira Epic            | Jira Key | Notes                            |
| ------------------- | -------------------- | -------- | -------------------------------- |
| Viewing & Display   | Bill of materials UX | FAB-68   | Covers FAB-158, FAB-159, FAB-167 |
| Search & Discovery  | Bill of materials UX | FAB-68   | Covers FAB-160                   |
| Data Organization   | Bill of materials UX | FAB-68   | Covers FAB-161, FAB-162          |
| Selection & Actions | Bill of materials UX | FAB-68   | Covers FAB-163                   |
| Customization       | Bill of materials UX | FAB-68   | Covers FAB-164                   |
| 3D Integration      | Bill of materials UX | FAB-68   | Covers FAB-166                   |
| Panel Management    | Bill of materials UX | FAB-68   | Covers FAB-167, FAB-168, FAB-170 |
| Data Export         | Bill of materials UX | FAB-68   | Covers FAB-165                   |
| User Experience     | Bill of materials UX | FAB-68   | Covers FAB-171                   |

## Work Package Creation & Management

| Doc Epic                                      | Jira Epic                                     | Jira Key | Notes                                                                  | Workflows                                  |
| --------------------------------------------- | --------------------------------------------- | -------- | ---------------------------------------------------------------------- | ------------------------------------------ |
| Defining work packages                        | Defining work packages                        | FAB-116  | Work package creation (US-1 – US-3)                                    | WF 1–3 (20 scenarios) — published to epic  |
| Manage work packages (project & master lists) | Manage work packages (project & master lists) | FAB-118  | List, search, sort, filter, edit, delete, column config (US-4 – US-11) | WF 4–10 (28 scenarios) — published to epic |

---

## All Jira Epics (FAB Project)

Reference table of all known Jira epics for quick lookup:

| Jira Key | Epic Name                                                | Status      | Domain         |
| -------- | -------------------------------------------------------- | ----------- | -------------- |
| FAB-5    | New project creation                                     | In Progress | Project Mgmt   |
| FAB-10   | Synchronize project data (Corsa, ProjectSight, Connect)  | Backlog     | Data/Sync      |
| FAB-11   | First steps initializing the Corsa services              | In Progress | Infrastructure |
| FAB-38   | Project Landing page                                     | In Progress | Project Mgmt   |
| FAB-49   | Basic project dashboard                                  | Backlog     | Project Mgmt   |
| FAB-51   | Publish fabrication release from Revit                   | Backlog     | Release        |
| FAB-67   | Fabrication release review and accept                    | Backlog     | Release        |
| FAB-68   | Bill of materials UX                                     | In Progress | BOM            |
| FAB-70   | Simple Change Management                                 | Backlog     | Data/Sync      |
| FAB-72   | Sync Corsa data with Revit                               | Backlog     | Data/Sync      |
| FAB-107  | Project UI Refactor                                      | In Progress | Project Mgmt   |
| FAB-112  | Defining assemblies (spooling)                           | Backlog     | Assembly       |
| FAB-113  | Assembly 3D viewer interaction                           | Backlog     | Assembly       |
| FAB-314  | Assembly list and management UI                          | Backlog     | Assembly       |
| FAB-315  | Advanced 3D selection mechanics                          | Backlog     | Assembly       |
| FAB-115  | Bi-Directional Assembly Synchronization & Data Integrity | Backlog     | Assembly       |
| FAB-116  | Defining work packages                                   | Backlog     | Work Packages  |
| FAB-117  | Import work packages from Revit                          | Backlog     | Work Packages  |
| FAB-118  | Manage and prioritize work packages                      | Backlog     | Work Packages  |
| FAB-121  | Work package content                                     | Backlog     | Work Packages  |
| FAB-122  | Shop progress tracking                                   | Backlog     | Shop           |
| FAB-130  | Redesign project creation wizard                         | Done        | Project Mgmt   |
| FAB-175  | Standardized Core Filtering Component                    | In Progress | Filtering      |
| FAB-195  | Basic model ingestion                                    | To Do       | Data/Sync      |
| FAB-200  | Basic assembly management API                            | Backlog     | Assembly       |
| FAB-207  | Universal 3D Viewer (U3DV) research                      | In Progress | 3D Viewer      |
| FAB-208  | MVP general usability improvements                       | Backlog     | UX             |
| FAB-209  | Licensing & User Access Research                         | Backlog     | Infrastructure |
| FAB-210  | Create 3D Viewer Application - Module Federation         | Backlog     | 3D Viewer      |
