import { WorkPackage } from '../models/work-package.model';

/**
 * Permutes existing priority values among work packages in a work area to match
 * the board column order after drag-and-drop.
 */
export function reorderWorkAreaPriorities(
  packages: WorkPackage[],
  workAreaSlug: string,
  orderedIds: string[]
): WorkPackage[] {
  const areaPackages = packages.filter((p) => p.workAreaSlugs?.includes(workAreaSlug));

  if (areaPackages.length === 0 || orderedIds.length !== areaPackages.length) {
    return packages;
  }

  const areaIdSet = new Set(areaPackages.map((p) => p.id));
  if (!orderedIds.every((id) => areaIdSet.has(id))) {
    return packages;
  }

  const prioritySlots = areaPackages.map((p) => p.priority).sort((a, b) => a - b);
  const priorityById = new Map<string, number>();
  orderedIds.forEach((id, index) => {
    priorityById.set(id, prioritySlots[index]);
  });

  const now = new Date();
  return packages.map((wp) => {
    const newPriority = priorityById.get(wp.id);
    if (newPriority === undefined) {
      return wp;
    }
    return { ...wp, priority: newPriority, updatedAt: now };
  });
}
