import { MOCK_PROJECTS as SHARED_PROJECTS, MODEL_WP_SEED } from '@hcworkspace/fabui-design/shared/data-access';
import { Project } from '../models/project.model';
import { WorkPackage, Material } from '../models/work-package.model';

/** Corsa projects that have registry-backed model-linked work packages. */
const WORK_PACKAGE_PROJECT_IDS = [...new Set(MODEL_WP_SEED.map((s) => s.projectId))];

/**
 * Mock Projects for Work Packages - sourced from shared mock database + model WP registry.
 */
export const MOCK_PROJECTS: Project[] = SHARED_PROJECTS.filter((p) => WORK_PACKAGE_PROJECT_IDS.includes(p.id)).map(
  (p) => ({
    id: p.id,
    name: p.name,
    color: p.color || '#6b7280',
    description: p.description,
    trimbleConnectProjectId: p.trimbleConnect?.projectId ?? undefined,
    trimbleConnectProjectName: p.trimbleConnect?.projectId ? p.name : undefined,
    status: p.status,
    projectType: p.projectType,
    generalContractor: p.generalContractor,
    projectManager: p.projectManager,
    foreman: p.foreman,
    superintendent: p.superintendent,
  })
);

/**
 * Get project by ID
 */
export function getProjectById(projectId: string): Project | undefined {
  return MOCK_PROJECTS.find((p) => p.id === projectId);
}

/** Distinct tags present on the given work packages (e.g. filter UI). */
export function getAllTagsFromPackages(workPackages: readonly WorkPackage[]): string[] {
  const tags = new Set<string>();
  workPackages.forEach((wp) => wp.tags.forEach((tag) => tags.add(tag)));
  return Array.from(tags).sort();
}

/** Distinct group names from work packages. */
export function getAllWorkPackageGroupNamesFromPackages(workPackages: readonly WorkPackage[]): string[] {
  const names = new Set<string>();
  workPackages.forEach((wp) => wp.groups?.forEach((g) => names.add(g.name)));
  return Array.from(names).sort();
}

/** Distinct materials from work packages. */
export function getAllMaterialsFromPackages(workPackages: readonly WorkPackage[]): Material[] {
  const materials = new Set<Material>();
  workPackages.forEach((wp) => wp.materials.forEach((m) => materials.add(m)));
  return Array.from(materials).sort();
}
