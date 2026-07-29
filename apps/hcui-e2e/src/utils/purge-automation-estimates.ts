/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

/**
 * @file purge-automation-estimates.ts
 *
 * Shared async utility that wipes ALL projects and estimates visible to the
 * authenticated test account.  Because the ProjectOwner account is a dedicated
 * automation-only identity there is no legitimate user data to protect — every
 * project and estimate in the account is a test artefact.
 *
 * Consumed by:
 *   - `global-setup.ts`                  — pre-run full reset
 *   - `global-teardown.ts`               — post-run safety net
 *   - `scripts/purge-automation-data.ts` — on-demand manual purge
 *
 * Design decisions
 * ----------------
 * • **No prefix filter**: previously only names matching AUTOMATION_NAME_PREFIXES
 *   were deleted.  Switching to a full-account wipe means manually-created
 *   entries such as "Rich test" are also removed, which is the desired
 *   behaviour for a dedicated test account.
 * • **Project-centric primary pass**: `listProjects()` drives Pass 1.  For
 *   every project, `deleteAllEstimatesForProject` is called first (removes all
 *   linked MEP estimates), then `deleteProject` removes the TC project.  This
 *   is reliable even when `listAllEstimates()` returns incomplete data.
 * • **Estimate-only secondary pass**: `listAllEstimates()` catches any MEP
 *   estimates that are not linked to a project found in Pass 1.
 * • **Idempotent**: every delete is wrapped in `.catch()`.  404 responses
 *   (already deleted) are silenced and counted as successes.
 */

import type { Estimates } from '../apis/estimates/estimates';
import type { Projects } from '../apis/projects/projects';

export interface PurgeResult {
  /** Number of automation estimates/projects successfully deleted. */
  deleted: number;
  /** Number of delete calls that failed (404 counts as success, not failure). */
  failed: number;
}

/**
 * Deletes ALL projects and estimates visible to the authenticated test account.
 *
 * Pass 1 (project-centric): enumerates every TC project via `listProjects()`,
 * then for each calls `deleteAllEstimatesForProject` followed by `deleteProject`.
 *
 * Pass 2 (estimate-only): enumerates remaining MEP estimates via
 * `listAllEstimates()` and deletes any not already handled by Pass 1.
 *
 * @param estimatesApi - Authenticated Estimates API client.
 * @param projectsApi  - Authenticated Projects API client.
 * @param label        - Log prefix (e.g. `"[global-teardown]"`) for tracing.
 * @returns            - Counts of deleted and failed resources.
 */
export async function purgeAutomationEstimates(
  estimatesApi: Estimates,
  projectsApi: Projects,
  label: string
): Promise<PurgeResult> {
  let deleted = 0;
  let failed = 0;

  // ── Pass 1: project-centric sweep (primary) ───────────────────────────────
  let allProjects: Awaited<ReturnType<typeof projectsApi.listProjects>>;
  try {
    allProjects = await projectsApi.listProjects();
  } catch (err) {
    console.warn(
      `${label} listProjects failed — skipping project sweep: ` + `${err instanceof Error ? err.message : String(err)}`
    );
    allProjects = [];
  }

  if (allProjects.length === 0) {
    console.log(`${label} Pass 1 (projects): no projects found.`);
  } else {
    console.log(`${label} Pass 1 (projects): found ${allProjects.length} project(s) to delete.`);
    for (const project of allProjects) {
      console.log(`${label}   Project ${project.id} ("${project.name}"): deleting estimates…`);
      await estimatesApi
        .deleteAllEstimatesForProject(project.id)
        .then(() => {
          deleted++;
        })
        .catch((err) => {
          if (String(err).includes('404') || String(err).includes('not found')) return;
          console.warn(
            `${label}   deleteAllEstimatesForProject(${project.id}) failed: ` +
              `${err instanceof Error ? err.message : String(err)}`
          );
          failed++;
        });

      await projectsApi
        .deleteProject(project.id)
        .then(() => {
          deleted++;
        })
        .catch((err) => {
          if (String(err).includes('404') || String(err).includes('PROJECT_DELETED')) {
            deleted++;
            return;
          }
          console.warn(
            `${label}   deleteProject(${project.id}) failed: ` + `${err instanceof Error ? err.message : String(err)}`
          );
          failed++;
        });
    }
    console.log(`${label} Pass 1 complete — deleted: ${deleted}, failed: ${failed}.`);
  }

  // ── Pass 2: estimate-only sweep (secondary safety net) ───────────────────
  const handledProjectIds = new Set(allProjects.map((p) => p.id));

  let allEstimates: Awaited<ReturnType<typeof estimatesApi.listAllEstimates>>;
  try {
    allEstimates = await estimatesApi.listAllEstimates();
  } catch (err) {
    console.warn(
      `${label} listAllEstimates failed — skipping estimate-only sweep: ` +
        `${err instanceof Error ? err.message : String(err)}`
    );
    return { deleted, failed };
  }

  // Only act on estimates whose project was NOT already handled in Pass 1.
  const remainingEstimates = allEstimates.filter((e) => !e.projectId || !handledProjectIds.has(e.projectId));

  if (remainingEstimates.length === 0) {
    console.log(`${label} Pass 2 (estimates): no remaining estimates found.`);
  } else {
    console.log(`${label} Pass 2 (estimates): found ${remainingEstimates.length} remaining estimate(s) to delete.`);

    const byProject = new Map<string, string>();
    const orphanEstimateIds: string[] = [];

    for (const e of remainingEstimates) {
      if (e.projectId) {
        if (!byProject.has(e.projectId)) byProject.set(e.projectId, e.name);
      } else {
        orphanEstimateIds.push(e.id);
      }
    }

    for (const [projectId, sampleName] of byProject) {
      console.log(`${label}   Deleting estimates + project ${projectId} (e.g. "${sampleName}")…`);
      await estimatesApi
        .deleteAllEstimatesForProject(projectId)
        .then(() => {
          deleted++;
        })
        .catch((err) => {
          console.warn(
            `${label}   deleteAllEstimatesForProject(${projectId}) failed: ` +
              `${err instanceof Error ? err.message : String(err)}`
          );
          failed++;
        });
      await projectsApi
        .deleteProject(projectId)
        .then(() => {
          deleted++;
        })
        .catch((err) => {
          if (String(err).includes('404') || String(err).includes('PROJECT_DELETED')) {
            deleted++;
            return;
          }
          console.warn(
            `${label}   deleteProject(${projectId}) failed: ` + `${err instanceof Error ? err.message : String(err)}`
          );
          failed++;
        });
    }

    for (const estimateId of orphanEstimateIds) {
      await estimatesApi
        .deleteEstimate(estimateId)
        .then(() => {
          deleted++;
        })
        .catch((err) => {
          console.warn(
            `${label}   deleteEstimate(${estimateId}) failed: ` + `${err instanceof Error ? err.message : String(err)}`
          );
          failed++;
        });
    }

    console.log(`${label} Pass 2 complete — deleted: ${deleted}, failed: ${failed}.`);
  }

  return { deleted, failed };
}
