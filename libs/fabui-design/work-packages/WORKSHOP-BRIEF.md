# Work Packages Page — Workshop Brief

**Purpose of this document:** Give workshop participants a shared understanding of what the Work Packages page is trying to do, the current design and workflows, and where things are unclear or missing. Use it to align before brainstorming functionalities and workflow improvements.

---

## 1. What We Are Trying to Build

### Vision (in one sentence)

A **Work Packages** experience where users can **see all fabrication work packages** (across projects), **filter and search** them, **release work to the shop**, and **prioritize and assign** that work to workshops (e.g. Copper, Threaded, Welded, PVC, Hangers, Duct) — in both a **table** view and a **board (“Prioritize”)** view.

### Domain context

- **Work package (WP):** A unit of fabrication work to be completed. It belongs to a **project**, has a **status**, **due date**, **materials**, **tags**, and can be **assigned to one or more workshops**.
- **Workshop:** A fabrication area/team (e.g. Copper, Threaded, Welded, PVC, Hangers, Duct). Work packages are assigned to workshops for execution.
- **Project:** A construction project. Work packages reference a project via `projectId`; the page shows WPs from all projects (with filters by project).

So the page is **cross-project**: it’s the place to manage and prioritize fabrication work **globally**, not only inside a single project.

---

## 2. Where the Work Packages Page Lives in the App

- **Standalone Work Packages page**  
  The main place we’re building: a full page with table view, Prioritize (board) view, filters, and bulk actions. This is what this brief focuses on.

- **Project details**  
  Projects have a “Work Packages” tab that shows WPs for that project (different model/UI in places). The relationship between “project-level WPs” and “global work packages page” is **not fully defined** (same data? different?).

- **3D viewer / model panel**  
  There is a “Work Packages” tab in the model panel that lists work packages (e.g. from the model) with a “Create” action. Again, how this ties to the standalone Work Packages page and to project WPs is **not fully defined**.

For the workshop, it’s useful to be explicit: **the Work Packages page** = the standalone page; then we can discuss how it should connect to projects and to the 3D/model context.

---

## 3. What Exists Today (Implemented Behavior)

### 3.1 Data model (conceptual)

- **Work package:** id, name, description, projectId, status, priority, needByDate, progress (completedItems/totalItems), tags, materials, workshopAssignments, isReleasedToShop, releasedAt/releasedBy, isSplit/splitFromId, etc.
- **Status:** `Draft` → `Ready` → `In Progress` → `At Risk` | `Complete` | `Hold`.
- **Workshops:** Slug + name (e.g. copper, threaded, welded, pvc, hangers, duct). “Unassigned” is a **column** on the board, not a workshop.

### 3.2 Two main views

| View                   | Purpose                                                                                | Data shown                                                              |
| ---------------------- | -------------------------------------------------------------------------------------- | ----------------------------------------------------------------------- |
| **Table**              | List and manage all WPs (filtered). Select rows, bulk actions, inline status/workshop. | All WPs matching current filters (paginated).                           |
| **Prioritize (board)** | Assign and order work by workshop (kanban-style). Drag between columns.                | **Only WPs that are “released to shop”** (`isReleasedToShop === true`). |

So: **Table** = full list (released and not). **Board** = only released work, organized by workshop (plus “Unassigned”).

### 3.3 Main workflows (as implemented)

1. **Release to shop**

   - User selects WPs in **table** view.
   - Clicks “Release to Shop”.
   - Modal: only WPs in **Draft** are eligible; others are listed as “skipped”.
   - On confirm: eligible WPs get `isReleasedToShop = true`, and Draft → Ready.
   - Released WPs then appear on the **Prioritize** board.

2. **Unrelease from shop**

   - Select released WPs in table → “Unrelease from Shop”.
   - Clears `isReleasedToShop` (and releasedAt/releasedBy).
   - They disappear from the board.

3. **Put on hold**

   - Select WPs in table → “Put on Hold”.
   - Status set to `Hold`.

4. **Status changes**

   - In table or on cards: user can change status (e.g. Draft, Ready, In Progress, At Risk, Complete, Hold).
   - No strict state machine is enforced in the UI (e.g. can you go from Complete back to In Progress?).

5. **Workshop assignment**

   - **Table:** Change workshop per WP (e.g. dropdown).
   - **Board:** Drag card to a workshop column (or to Unassigned).
   - A WP can be assigned to **multiple workshops** (same WP can appear in multiple columns).

6. **Priority**

   - In table: sort/order implies priority.
   - On board: order within a column = priority (drag to reorder).

7. **Split**

   - For **unassigned** WPs on the board: “split” creates multiple copies (e.g. 2) for different workshops; they are linked via `splitFromId`.

8. **Merge**

   - Merge split WPs (same `splitFromId`) back into one.

9. **Auto-assign**
   - “Auto-assign” (single or “all”): assigns unassigned WPs to workshops based on tags (e.g. workshop-related tags).

### 3.4 Filtering and toolbar

- **Filter panel** (toolbar, side panel): project(s), workshop(s), status(es), materials, tags, due date range / need-by custom range, “released to shop” yes/no, “assigned” yes/no, search.
- **Filter bar** (top): view toggle (Table / Prioritize), search, count, selection summary, bulk actions (Release / Unrelease / Put on Hold in table view only).

### 3.5 What is **not** implemented (or only hinted)

- **Create work package:** Empty state says “create a new work package” but there is **no create flow** on this page (no button, no form). Creation exists in other contexts (e.g. model panel “Create”) but not wired to this page.
- **Edit work package:** No dedicated edit flow (e.g. open a WP to edit name, dates, materials). Some inline editing (status, workshop) only.
- **Clear workflow rules:** When can status move from A to B? Who can release/unrelease? What happens to progress when unreleasing?
- **Project ↔ Work Packages page:** Are WPs on this page the same as “project work packages”? Created where, shown where?
- **Settings:** Toolbar has a “Settings” entry; content is “Coming soon” (work package settings/configuration).

---

## 4. Intended User Journeys (Current Assumptions)

These are implied by the UI; the workshop can validate or change them.

1. **Planning / office:**  
   User works in **Table** view: filters by project/workshop/status, finds WPs, selects a set, **releases** them to shop. Those WPs become visible on the board.

2. **Prioritization / scheduling:**  
   User switches to **Prioritize** view: sees only released WPs. Drags from Unassigned into workshop columns, reorders within columns, maybe splits one WP into several workshop portions, or merges splits. Possibly uses “Auto-assign”.

3. **Execution / shop:**  
   (Less clear in the current UI.) Presumably shop sees work by workshop; progress and status updates (In Progress, Complete, At Risk) happen somewhere — the same page or another.

4. **Corrections:**  
   User can **unrelease** from table, or put WPs **on hold**, and change status/workshop in table or on the board.

Where these break down or feel wrong is exactly what the workshop should tease out.

---

## 5. Gaps and Open Questions (for the Workshop)

Use these to drive discussion.

### Workflows and rules

- **Status lifecycle:** Should we enforce allowed transitions (e.g. Draft → Ready → In Progress → Complete) and block invalid ones? What about Hold and At Risk?
- **Release rules:** Only Draft can be released today. Should “Ready” or “In Progress” ever be (un)released? What happens to progress when unreleasing?
- **Roles:** Who can release/unrelease? Same permissions as “edit WP” or different?
- **Board vs table:** Is “board = released only” the right rule? Or should the board show all WPs with a different filter (e.g. “released” as default)?

### Creation and editing

- **Where are WPs created?** From project? From 3D/model? From the Work Packages page? All of the above?
- **Create on this page:** Do we need “Create work package” here (and if so, minimal form vs full wizard)?
- **Edit:** Do we need a dedicated “Open WP” (detail/edit) experience from this page, or is inline + filters enough?

### Scope and context

- **Project ↔ global:** Is the standalone page “all projects” only, or do we ever show “work packages for this project” in the same UI (e.g. via filter or route)?
- **3D / model:** How do model-derived WPs (e.g. from the model panel) show up on the Work Packages page? Same list, same status/release flow?

### Prioritize (board) view

- **Unassigned:** Is “Unassigned” the right name and the right place for “not yet assigned to a workshop”? What happens when we “assign” — only add to one workshop or allow multiple?
- **Split/merge:** Is split-only-for-unassigned correct? When we merge, do we keep one workshop or need to choose?
- **Multi-workshop:** A WP in multiple columns: is that “same work, multiple workshops” (e.g. shared job) or “split portions”? Current implementation allows both (split has `isSplit`; multi-assignment is separate).

### UX and copy

- **Naming:** “Release to Shop” vs “Send to board” vs “Make available for prioritization” — which matches how users talk?
- **Empty states:** Table empty vs board empty: different messages and actions?
- **Bulk actions in Prioritize:** Today bulk Release/Unrelease/Hold are only in table. Should any of these exist on the board (e.g. multi-select and “Unrelease”)?

### Settings and configuration

- **What belongs in “Work package settings”?** Column visibility? Default filters? Status list? Workshop list?
- **Workshops:** Are workshops fixed (e.g. Copper, Threaded, …) or configurable per tenant/project?

---

## 6. Workshop Agenda Suggestions

1. **Context (10 min):** Walk through this brief — what the page is, where it lives, table vs board, release/unrelease.
2. **User roles (10 min):** Who uses this page? Planner, shop lead, fabricator, project manager? One persona or several?
3. **Journey mapping (20 min):** From “work is defined” to “work is done”. Where does the Work Packages page sit? Where do we need create/edit?
4. **Workflow rules (20 min):** Status transitions, release/unrelease rules, who can do what.
5. **Gaps and prioritization (20 min):** Which of the open questions above are must-solve vs nice-to-have? What’s missing from this list?
6. **Next steps (10 min):** Decisions to document, follow-up spikes (e.g. “Create WP” flow, status state machine), and any UX copy/naming decisions.

---

## 7. Summary

- **Work Packages page:** Cross-project list and prioritization of fabrication work; Table view (all WPs) + Prioritize view (released only, by workshop).
- **Core workflows:** Release to shop (from table) → appear on board; assign to workshops (table or drag on board); status and priority; split/merge for unassigned WPs; unrelease and put on hold.
- **Main gaps:** No create/edit on this page; unclear link to projects and 3D; no formal status/release rules; “Release to Shop” and board behavior may not match how users think about the process.

Use this brief to get everyone on the same page, then brainstorm functionalities and workflows so the next iteration feels right.
