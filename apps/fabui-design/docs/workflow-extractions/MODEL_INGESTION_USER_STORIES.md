# Model Ingestion User Stories

**Generated From:** Ian Struthers breakdown + `docs/workflow-extractions/MODEL_INGESTION_WORKFLOW_EXTRACTION.md`  
**Date:** 2026-06-23  
**User Stories:** 5

---

## Table of Contents

### FAB-195: Model Ingestion

1. [US-1: Project models panel / widget basic behavior](#us-1-project-models-panel--widget-basic-behavior)
2. [US-2: Fetch new models](#us-2-fetch-new-models)
3. [US-3: Accept new model for fabrication](#us-3-accept-new-model-for-fabrication)
4. [US-4: Update existing fabrication model](#us-4-update-existing-fabrication-model)
5. [US-5: Reclassify other model to fabrication](#us-5-reclassify-other-model-to-fabrication)

---

## FAB-195: Model Ingestion

> Core model discovery, classification, ingestion, and version management between Corsa and Trimble Connect.
> **Goals supported:** Keep model state current, enable deterministic ingestion decisions, preserve a clear UI split between fabrication and reference models.
> **Jira Epic:** `FAB-195`

### US-1: Project models panel / widget basic behavior

**Epic:** FAB-195: Model Ingestion  
**Priority:** High  
**Estimated Effort:** S  
**Requirements:** N/A (no FRD provided)  
**Video Reference:** `ModelIngestion.mp4` 00:00 - 01:56  
**Jira Ref:** `FAB-497`  
**Jira Status:** `Published: FAB-497`

**As a** Corsa User  
**I want to** view and interact with project models in the project models panel and dashboard widget  
**So that** I can understand which models are fabrication-active and control what I see in the 3D viewer

**Functional Summary:**  
The project models panel in the 3D viewer and the project models widget on the project details dashboard show models organised into Fabrication Models and Other Models. When new candidates exist, they appear in a separate New Models section. Each model row provides an eye icon to load or unload geometry in the 3D viewer. Models that have not been ingested into Corsa (New and Other models) do not populate Assemblies, Work Packages, or BOM panel data when loaded. A search field filters models across all sections.

**Acceptance Criteria:**

- [ ] The model overview shows distinct sections labeled "Fabrication Models" and "Other Models".
- [ ] Each section shows a visible count that updates when model classification changes.
- [ ] When new model candidates exist, they appear in a "New Models" section separate from Fabrication and Other.
- [ ] Any model row provides an eye icon to toggle the model on or off in the 3D viewer.
- [ ] Toggling a model on loads its geometry into the viewer; toggling it off unloads it.
- [ ] New and Other models that have not been ingested into Corsa do not populate Assemblies, Work Packages, or BOM panel data when loaded in the viewer.
- [ ] A search field filters model rows by name across all sections.
- [ ] The same model inventory and section structure is available from both the project details dashboard and the 3D viewer project models panel.

**Constraints:** Must use domain terminology from `DOMAIN_GLOSSARY.md`.  
**Dependencies:** None.  
**DoR:** Model summary data contract and section labels are finalized.  
**DoD:** Section labels, counts, visibility toggle, search, and project data limitations render accurately from model state in both entry points.  
**Out of Scope:** Model classification, ingestion, and version update workflows.  
**Related Scenarios:** TBD

---

### US-2: Fetch new models

**Epic:** FAB-195: Model Ingestion  
**Priority:** High  
**Estimated Effort:** M  
**Requirements:** N/A (no FRD provided)  
**Video Reference:** `ModelIngestion.mp4` 01:56 - 03:40, 05:43 - 06:12, 08:17 - 08:58  
**Jira Ref:** `FAB-498`  
**Jira Status:** `Published: FAB-498`

**As a** Corsa User  
**I want to** fetch new and updated models from Trimble Connect  
**So that** I can quickly identify what has changed since my last sync

**Functional Summary:**  
The user can trigger `Fetch New Models` from either the project details dashboard or the 3D viewer project models panel. The fetch button stays visible at all times. During scanning, inline progress feedback appears on the button. New models appear in the "New Models" section. Existing Fabrication models with a newer version available appear in a "New Version Available" sub-group at the top of the Fabrication Models section. If neither new nor updated models are detected, a temporary toast reports that Corsa is up to date.

**Acceptance Criteria:**

- [ ] Clicking `Fetch New Models` starts a Trimble Connect scan for the active project.
- [ ] The Fetch New Models button remains visible regardless of current candidate count.
- [ ] While scanning, the button shows inline progress feedback and is disabled until the scan completes.
- [ ] If a new model is detected, it appears in the "New Models" section with its model name visible.
- [ ] If an existing Fabrication model has a newer version available in Trimble Connect, it appears in a "New Version Available" sub-group at the top of the Fabrication Models section.
- [ ] The "New Version Available" sub-group is visually highlighted to communicate that existing fabrication models require attention.
- [ ] If no new or updated models are detected, a temporary toast reports no new models and no New Models section is shown.
- [ ] Fetch behavior is identical whether invoked from the project details dashboard or the 3D viewer project models panel.
- [ ] No separate reload controls appear in the New Models section header or project models panel header.

**Constraints:** Requires active Trimble Connect integration on the project.  
**Dependencies:** US-1.  
**DoR:** Scan endpoint and status response schema are available.  
**DoD:** Scan status, new model surfacing, version sub-group rendering, and no-result toast handling are all observable in UI from both entry points.  
**Out of Scope:** Retry/backoff strategy for transient API failures; automatic background polling.  
**Related Scenarios:** TBD

---

### US-3: Accept new model for fabrication

**Epic:** FAB-195: Model Ingestion  
**Priority:** High  
**Estimated Effort:** L  
**Requirements:** N/A (no FRD provided)  
**Video Reference:** `ModelIngestion.mp4` 03:40 - 05:41, 07:11 - 08:17  
**Jira Ref:** `FAB-499`  
**Jira Status:** `Published: FAB-499`

**As a** Corsa User  
**I want to** decide whether each newly detected model should be imported for fabrication  
**So that** fabrication workflows only use approved models while preserving other models as references

**Functional Summary:**  
For each model in the New Models section, the user can choose to import it to Corsa for Fabrication (Yes) or move it to Other Models (No). Before deciding, the user can toggle the 3D model view using the eye icon on the candidate row. Choosing Yes starts geometry analysis and BOM extraction as a background process — the user is not blocked and can continue working in Corsa. A progress indicator on the model row communicates ingestion status. On success, the model is persisted in Corsa, moved to Fabrication Models, and a toast confirms completion. Choosing No moves the model to Other Models without ingestion. The New Models section is removed when no additional pending candidates remain.

**Acceptance Criteria:**

- [ ] Each newly detected model in the New Models section displays a clear Yes/No fabrication decision.
- [ ] The user can toggle the 3D model view by clicking the eye icon on the candidate row.
- [ ] Choosing `Yes` starts fabrication ingestion (geometry analysis and BOM extraction) as a background process.
- [ ] Ingestion runs in the background — the user can continue navigating and working in Corsa without being blocked.
- [ ] A progress indicator is visible on the model row in the 3D viewer panel while ingestion is in progress.
- [ ] On successful ingestion, the model is persisted in Corsa, listed in Fabrication Models, and the Fabrication Models count increments.
- [ ] A toast informs the user that the model has been successfully ingested.
- [ ] Choosing `No` moves the model to Other Models without starting ingestion; the Other Models count increments.
- [ ] After a decision is made, the New Models section is removed when no additional pending candidates exist.
- [ ] Error handling for failed ingestion is surfaced to the user (details TBD).

**Constraints:** Decision controls must be unambiguous and visibly associated with the selected model candidate. Ingestion status must be user-visible and tied to the selected candidate.  
**Dependencies:** US-1, US-2.  
**DoR:** Candidate state model supports `pending`, `fabrication`, and `other`; ingestion pipeline contract defines processing and success states.  
**DoD:** End-to-end preview → decision → import or reclassify → count update is demonstrable; user can interact with other Corsa features during ingestion.  
**Out of Scope:** Batch classification of multiple candidates in one action; detailed failure recovery UX and rollback flows.  
**Related Scenarios:** TBD

---

### US-4: Update existing fabrication model

**Epic:** FAB-195: Model Ingestion  
**Priority:** High  
**Estimated Effort:** M  
**Requirements:** N/A (no FRD provided)  
**Video Reference:** `ModelIngestion.mp4` 01:56 - 02:39, 04:58 - 05:41  
**Jira Ref:** `FAB-500`  
**Jira Status:** `Published: FAB-500`

**As a** Corsa User  
**I want to** update or ignore newer versions of existing Fabrication models  
**So that** fabrication teams are always working with the latest data when they choose to

**Functional Summary:**  
When Fetch New Models identifies a newer version of an already-ingested Fabrication model, the model appears in the "New Version Available" sub-group within Fabrication Models. The user can choose Update to overwrite the existing version with the new version, or Ignore to keep the current version and dismiss the alert. The Fabrication Models count does not increment solely due to version alerts.

**Acceptance Criteria:**

- [ ] Models with a newer version available appear in the "New Version Available" sub-group at the top of the Fabrication Models section.
- [ ] The sub-group is visually highlighted to communicate that existing fabrication models require attention.
- [ ] Each affected model row provides Update and Ignore actions.
- [ ] Choosing `Update` overwrites the existing version of the model with the new version from Trimble Connect.
- [ ] Choosing `Ignore` keeps the existing version and removes the "New Version Available" flag from the model.
- [ ] Once a new version has been ignored, it should not be flagged as "New Version Available" again when the Fetch New Models sequence is subsequently run, unless / until a newer version is available.
- [ ] The warning state remains visible across refresh cycles until the user chooses Update or Ignore.
- [ ] The UI does not falsely increment the Fabrication Models count solely due to version alerts.
- [ ] Update and Ignore actions do not break existing model navigation or preview actions.

**Constraints:** Version alert state must not break existing model navigation or preview actions.  
**Dependencies:** US-1, US-2.  
**DoR:** Version-detection signal from scan response is available.  
**DoD:** Update and Ignore flows are testable from the New Version Available sub-group; warning state persists correctly until action is taken.  
**Out of Scope:** Full change management (compare and contrast); merge/replace conflict resolution.  
**Related Scenarios:** TBD

---

### US-5: Reclassify other model to fabrication

**Epic:** FAB-195: Model Ingestion  
**Priority:** Medium  
**Estimated Effort:** S  
**Requirements:** N/A (no FRD provided)  
**Video Reference:** N/A (MVP extension)  
**Jira Ref:** `FAB-501`  
**Jira Status:** `Published: FAB-501`

**As a** Corsa User  
**I want to** promote a model from Other Models to Fabrication Models  
**So that** I can correct earlier classification decisions without starting over

**Functional Summary:**  
Models in the Other Models section expose a kebab ("…") menu with a "Move to fabrication" action. Choosing it starts the fabrication ingestion workflow (same background process as US-3). On completion, the model moves to Fabrication Models and the count updates. Fabrication model rows do not expose demotion or removal actions in MVP.

**Acceptance Criteria:**

- [ ] Other model rows show a kebab ("…") menu with a "Move to fabrication" action.
- [ ] Choosing "Move to fabrication" starts the fabrication ingestion workflow (background process with progress indicator).
- [ ] On successful ingestion, the model moves to Fabrication Models and the Fabrication Models count increments.
- [ ] Fabrication model rows do not show a "Move to Other Models" option (MVP restriction — no demoting out of Fab).
- [ ] Neither Fabrication nor Other model rows show a "Remove from project" option (models are not removed from Trimble Connect).
- [ ] The kebab menu button is hidden on Fabrication model rows when no applicable actions remain.

**Constraints:** Classification service must support re-promoting an Other model to fabrication.  
**Dependencies:** US-1, US-3.  
**DoR:** Classification service supports re-promoting an Other model to fabrication.  
**DoD:** Other → Fab reclassification is testable from the models panel kebab menu.  
**Out of Scope (MVP):** Moving from Fabrication to Other; removing a model from the project.  
**Related Scenarios:** TBD

---

## Summary

| #         | User Story                                   | Epic    | Persona    | Priority | Requirements | Jira Ref | Jira Status        |
| --------- | -------------------------------------------- | ------- | ---------- | -------- | ------------ | -------- | ------------------ |
| US-1      | Project models panel / widget basic behavior | FAB-195 | Corsa User | High     | N/A          | FAB-497  | Published: FAB-497 |
| US-2      | Fetch new models                             | FAB-195 | Corsa User | High     | N/A          | FAB-498  | Published: FAB-498 |
| US-3      | Accept new model for fabrication             | FAB-195 | Corsa User | High     | N/A          | FAB-499  | Published: FAB-499 |
| US-4      | Update existing fabrication model            | FAB-195 | Corsa User | High     | N/A          | FAB-500  | Published: FAB-500 |
| US-5      | Reclassify other model to fabrication        | FAB-195 | Corsa User | Medium   | N/A          | FAB-501  | Published: FAB-501 |
| **Total** |                                              |         |            |          |              |          |                    |

### Epic Coverage

| Epic            | Jira Epic | Stories                      | Priority Breakdown |
| --------------- | --------- | ---------------------------- | ------------------ |
| Model Ingestion | FAB-195   | US-1, US-2, US-3, US-4, US-5 | 4 High, 1 Medium   |

---

## Personas

### Corsa User

- **Role:** Works in Corsa to review project models and manage fabrication readiness.
- **Primary Goals:** Understand which models are fabrication-active, fetch and classify new models, update existing models, and correct classification when needed.
- **Key Features:** Project models panel, Fabrication/Other/New model sections, Fetch New Models, eye icon visibility toggle, fabrication import, version update, kebab reclassification (Other → Fab).

---

## Priority Guidelines

With no FRD provided, priorities are assigned by implementation dependency and business risk:

- **High:** Required for basic panel behavior, model fetch, classification, ingestion, and version updates.
- **Medium:** Required for correcting classification decisions after initial import.
- **Low:** Not used in current scope.
