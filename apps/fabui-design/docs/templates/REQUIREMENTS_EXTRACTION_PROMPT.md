# Requirements Extraction Prompt Template

**Purpose:** Standardized prompt for extracting workflows and user stories from any source material.
Copy this template, fill in the fields, and use it as your first message when starting `/requirements`.

---

## How to Use

1. Copy the **Prompt** section below
2. Replace all `[placeholders]` with your actual values
3. Attach your source files using `@` references
4. Paste the filled-in prompt into a new Cursor chat

---

## Prompt

```
/requirements

## Feature: [Feature Name]
- **Domain:** [Corsa domain — e.g., work-packages, projects, viewer-3d, shared]

### Sources
[Attach one or more of the following. Delete lines that don't apply.]
- FRD: @[docs/frds/FEATURE_FRD.md]
- Recording: @[path/to/recording.mp4]
- Transcript: @[path/to/transcript.docx]
- Meeting notes: @[path/to/notes.md]
- Figma prototype: [Figma URL]
- Description: [Inline description or @path/to/description.md]

### Context
- **Stakeholder(s):** [Who described the requirements — name and role]
- **Date captured:** [When the requirements session happened]
- **Primary persona(s):** [From domain glossary — e.g., Site Superintendent, Project Manager, VDC Coordinator]

### Scope
- **In scope:** [Comma-separated list of what this feature covers]
- **Out of scope:** [Known exclusions — things mentioned but explicitly deferred]
- **Dependencies:** [Other features, services, or data this depends on]

### Goal
Generate the complete workflow extraction (Gherkin scenarios, flow diagrams, data model)
and all user stories for this feature, following the standard pipeline.
```

---

## Filled-In Example

This example shows how the Work Package Creation feature would have been prompted:

```
/requirements

## Feature: Assembly Creation & Management
- **Domain:** viewer-3d

### Sources
- FRD: @docs/frds/ASSEMBLY_CREATION_AND_MANAGEMENT_FRD.md
- Recording: @/Users/pborgst/Downloads/Assembly Creation Requirements demo.mp4
- Transcript: @/Users/pborgst/Downloads/Assembly Creation Requirements demo.docx

### Context
- **Stakeholder(s):** Ian Struthers (Product Owner)
- **Date captured:** 2026-03-25
- **Primary persona(s):** VDC Team Member, Shop Foreman, Field Superintendent

### Scope
- **In scope:** Advanced 3D selection (first/last click, hover/tab), assembly CRUD,
  list filtering, status management, bidirectional Revit sync
- **Out of scope:** Work Packages, automated rule-based spooling,
  shop scheduling & machine integration
- **Dependencies:** 3D Viewer component team, Revit API

### Goal
Generate the complete workflow extraction (Gherkin scenarios, flow diagrams, data model)
and all user stories for this feature, following the standard pipeline.
```

---

## Minimal Prompt (when context is obvious)

If you're in a hurry and the source material is self-explanatory, this shorter form also works.
The agent will ask for any missing context.

```
/requirements @[docs/frds/FEATURE_FRD.md] @[recording-or-transcript-file]

Feature: [Feature Name]
Domain: [domain]
Stakeholder: [name] ([date])
Goal: Generate workflow extraction + user stories
```

---

## What Happens Next

The `/requirements` agent will:

1. Process your source material (FRD provides scope, personas, and requirement traceability)
2. Generate `[FEATURE]_WORKFLOW_EXTRACTION.md` with Gherkin scenarios, flow diagrams, and data models
3. Suggest running `/story` with the FRD to generate user stories grouped under FRD-defined epics
4. The `/story` agent produces `[FEATURE]_USER_STORIES.md` with stories organized by epic
5. Optionally, `/jira` formats the stories into Jira-importable tickets with epic tickets

```
FRD ──────────────────────────────────────┐
 │                                         │
 ▼                                         ▼
/requirements  -->  /story (+ FRD)  -->  /jira
 (extraction)       (stories by epic)    (epic + story tickets)
```

---

## Tips for Better Results

- **Be specific about scope boundaries.** The clearest extractions come from knowing what's in vs. out of scope upfront. Items mentioned in the recording but deferred should be listed under "Out of scope."
- **Name the personas.** Use the approved names from the [Domain Glossary](../reference/DOMAIN_GLOSSARY.md): Project Manager, Material Manager, Workshop Superintendent, VDC Coordinator, Site Superintendent, Shop Worker, Quality Control Inspector, Production Manager.
- **Provide the transcript if available.** Even if you attach the video, a `.docx` transcript gives the agent searchable text and faster processing.
- **List dependencies explicitly.** If the feature depends on another feature being built first (e.g., "workshop configuration must exist"), call it out so it appears in the user story Dependencies section.
- **Include the FRD when available.** The FRD provides epic structure (section 3d), REQ-XX traceability (section 3a), and pre-populated scope boundaries (section 1e). This ensures stories are grouped under epics and every requirement is traceable through the pipeline. FRDs live in `docs/frds/`.

---

**Template Version:** 1.1
**Last Updated:** March 2026
**Related:** `agent-requirements-to-workflow.mdc`, `WORKFLOW_EXTRACTION_TEMPLATE.md`, `USER_STORIES_TEMPLATE.md`
