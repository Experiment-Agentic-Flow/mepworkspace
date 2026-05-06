# ProjectViewModel — canonical Corsa + UI extensions

`ProjectViewModel` ([project-view.model.ts](../../../../libs/fabui-design/projects/model/src/lib/models/project-view.model.ts)) extends the canonical Corsa **`Project`** from `@hcworkspace/fabui/projects/model`. It adds **only** UI/demo-only fields on top of the nested Corsa shape.

## Wire contract (nested only)

All API-visible project data lives on the canonical nested Corsa shape:

- **`jobsiteAddress`** — site address
- **`trimbleConnect`** — `{ projectId, region }`
- **`createInfo`** / **`updateInfo`** — `{ timestamp, fullName, email }`

[`project.mapper.ts`](../../../../libs/fabui-design/shared/data-access/src/lib/mappers/project.mapper.ts) is the single boundary:

- `toProjectViewModel` populates **only** the nested fields from Corsa responses.
- `toCreateRequest` / `toUpdateRequest` read **only** the nested fields (no legacy fallback).
- `status` is passed through unchanged; missing values default to `'pending'`.

## UI extensions on `ProjectViewModel`

The interface adds these non-wire extensions for `fabui-design`'s richer UI:

- **Demo / analytics** not tracked by Corsa: `completion`, `teamSize`, `budget`, `spent`.
- **Form-local mirrors** of nested address for the wizard/settings forms: `addressLine1`, `city`, `state`, `postalCode`, etc. These are **not** populated by the mapper; components that need them maintain their own local form state (see `project-settings.component.ts#toSettingsFormShape`).
- **Prototype-only** contract, personnel, shipping, fabrication-milestone, notary, and customer-contact fields surfaced in settings and the wizard but not round-tripped through Corsa.
- `settings?: ProjectSettings` — fabui-design-only per-project preferences.

## Migration history

The legacy **flat** TC/audit fields (`trimbleConnectProjectId`, `trimbleConnectProjectName`, `createdAt`, `createdBy`, `lastModifiedAt`, `lastModifiedBy`) have been fully removed from the model. Readers, writers, and mock seeds now use the nested shapes exclusively. TypeScript will surface any remaining references as errors; do not re-introduce them.

Routing keys off `project.id`; the previous `projectNameToSlug` helper has also been removed because Corsa does not enforce unique project names.
