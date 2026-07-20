# Feature Requirements Documents (FRDs)

This folder contains the Feature Requirements Documents for Corsa features. Each FRD defines the initiative, personas, functional requirements, epics, and acceptance criteria for a feature **before** implementation begins.

## Naming Convention

```
[FEATURE_NAME]_FRD.md
```

Use `UPPER_SNAKE_CASE`, matching the pattern in `docs/workflow-extractions/`.

**Examples:**

- `ASSEMBLY_CREATION_AND_MANAGEMENT_FRD.md`
- `WORK_PACKAGE_CREATION_FRD.md`
- `MATERIAL_TRACKING_FRD.md`

## FRD Structure

Every FRD should follow this standard structure (sections may be omitted if not applicable):

| Section                       | Content                                                                                                |
| ----------------------------- | ------------------------------------------------------------------------------------------------------ |
| **1. Initiative Definition**  | Overview, problem statement, goals, success metrics, out of scope                                      |
| **2. Users & Usage Context**  | Personas, user journeys, high-level use cases with priorities (P0/P1/P2)                               |
| **3. Requirements**           | Functional requirements (REQ-XX), non-functional requirements, epics (section 3d), acceptance criteria |
| **4. Delivery Plan**          | Release phasing                                                                                        |
| **5. Supporting Information** | Assumptions, dependencies, risks, open questions                                                       |

## How FRDs Integrate with the Pipeline

```
FRD ──► /requirements (provides scope, personas, out-of-scope)
 │          │
 │          ▼
 │      WORKFLOW_EXTRACTION.md (Gherkin scenarios)
 │          │
 └──────► /story (provides epics from section 3d for story grouping)
              │
              ▼
          USER_STORIES.md (stories grouped under FRD epics)
              │
              ▼
          /jira (generates epic tickets + story tickets)
```

- The **`/requirements`** agent uses the FRD to pre-populate scope, personas, and out-of-scope boundaries.
- The **`/story`** agent uses the FRD to group user stories under epics (section 3d) and map REQ-XX traceability.
- The **`/jira`** formatter generates one Jira Epic per FRD epic, with stories linked to their respective epic.

## Architecture companion docs

Some FRDs span multiple configuration domains. Use these architecture docs for **how the code fits together** (the FRD describes _what_ should be built):

| FRD                                                              | Architecture doc                                                                                   |
| ---------------------------------------------------------------- | -------------------------------------------------------------------------------------------------- |
| [WORKSHOP_CONFIGURATION_FRD.md](./WORKSHOP_CONFIGURATION_FRD.md) | [Shop Structure, Workflows & Checkpoints](../architecture/SHOP_STRUCTURE_WORKFLOWS_CHECKPOINTS.md) |

## Adding a New FRD

1. Create the FRD using the standard structure above
2. Save it in this folder as `[FEATURE_NAME]_FRD.md`
3. Reference it when running `/requirements` or `/story`:
   ```
   /requirements @docs/frds/FEATURE_NAME_FRD.md @recording.mp4
   ```

---

**Last Updated:** March 2026
