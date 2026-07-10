import type { WorkPackageFilter } from '../services/work-packages.service';

/** Count active filter criteria for toolbar badge display. */
export function countActiveWorkPackageFilters(f: WorkPackageFilter): number {
  let count = 0;
  if (f.projectIds?.length) count += f.projectIds.length;
  if (f.statuses?.length) count += f.statuses.length;
  if (f.materials?.length) count += f.materials.length;
  if (f.workshopSlugs?.length) count += f.workshopSlugs.length;
  if (f.workAreaSlugs?.length) count += f.workAreaSlugs.length;
  if (f.tags?.length) count += f.tags.length;
  if (f.groupNames?.length) count += f.groupNames.length;
  if (f.packageIdSearch) count += 1;
  if (f.searchTerm) count += 1;
  if (f.dueDateRange) count += 1;
  if (f.needByDateFrom || f.needByDateTo) count += 1;
  if (f.vdcDueDateFrom || f.vdcDueDateTo) count += 1;
  if (f.fabricationStartDateFrom || f.fabricationStartDateTo) count += 1;
  if (f.isReleasedToShop !== undefined) count += 1;
  if (f.isAssigned !== undefined) count += 1;
  if (f.hasGroups === true) count += 1;
  if (f.projectTypes?.length) count += f.projectTypes.length;
  if (f.generalContractors?.length) count += f.generalContractors.length;
  if (f.projectManagers?.length) count += f.projectManagers.length;
  if (f.foremen?.length) count += f.foremen.length;
  if (f.superintendents?.length) count += f.superintendents.length;
  return count;
}
