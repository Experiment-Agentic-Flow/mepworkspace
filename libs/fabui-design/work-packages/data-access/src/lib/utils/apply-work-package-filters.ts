import type { WorkPackage } from '../models/work-package.model';
import type { Project } from '../models/project.model';
import type { WorkPackageFilter, DueDateRange } from '../services/work-packages.service';

export interface ApplyWorkPackageFiltersContext {
  getProjectById?: (id: string) => Project | undefined;
  getWorkshopName?: (slug: string) => string;
  getWorkAreaName?: (slug: string) => string;
}

function startOfDay(date: Date): Date {
  const d = new Date(date);
  d.setHours(0, 0, 0, 0);
  return d;
}

function endOfDay(date: Date): Date {
  const d = new Date(date);
  d.setHours(23, 59, 59, 999);
  return d;
}

function addDaysEndOfDay(from: Date, days: number): Date {
  const d = new Date(from);
  d.setDate(d.getDate() + days);
  return endOfDay(d);
}

const ROLLING_DAY_PRESETS: Partial<Record<DueDateRange, number>> = {
  '7days': 7,
  '10days': 10,
  '30days': 30,
  '60days': 60,
};

/**
 * Pure filter function shared by WorkPackagesService and board view client-side filtering.
 */
export function applyWorkPackageFilters(
  packages: WorkPackage[],
  filter: WorkPackageFilter,
  context: ApplyWorkPackageFiltersContext = {}
): WorkPackage[] {
  const getProjectById = context.getProjectById ?? (() => undefined);
  const getWorkshopName = context.getWorkshopName ?? ((slug: string) => slug);
  const getWorkAreaName = context.getWorkAreaName ?? ((slug: string) => slug);

  let result = packages;

  if (filter.projectId) {
    result = result.filter((wp) => wp.projectId === filter.projectId);
  } else if (filter.projectIds && filter.projectIds.length > 0) {
    result = result.filter((wp) => filter.projectIds!.includes(wp.projectId));
  }

  if (filter.projectTypes?.length) {
    result = result.filter((wp) => {
      const proj = getProjectById(wp.projectId);
      return proj?.projectType && filter.projectTypes!.includes(proj.projectType);
    });
  }
  if (filter.generalContractors?.length) {
    result = result.filter((wp) => {
      const proj = getProjectById(wp.projectId);
      return proj?.generalContractor && filter.generalContractors!.includes(proj.generalContractor);
    });
  }
  if (filter.projectManagers?.length) {
    result = result.filter((wp) => {
      const proj = getProjectById(wp.projectId);
      return proj?.projectManager && filter.projectManagers!.includes(proj.projectManager);
    });
  }
  if (filter.foremen?.length) {
    result = result.filter((wp) => {
      const proj = getProjectById(wp.projectId);
      return proj?.foreman && filter.foremen!.includes(proj.foreman);
    });
  }
  if (filter.superintendents?.length) {
    result = result.filter((wp) => {
      const proj = getProjectById(wp.projectId);
      return proj?.superintendent && filter.superintendents!.includes(proj.superintendent);
    });
  }

  if (filter.workshopSlug) {
    result = result.filter((wp) => wp.workshopAssignments.some((a) => a.workshopSlug === filter.workshopSlug));
  } else if (filter.workshopSlugs && filter.workshopSlugs.length > 0) {
    result = result.filter((wp) =>
      wp.workshopAssignments.some((a) => filter.workshopSlugs!.includes(a.workshopSlug))
    );
  }

  if (filter.workAreaSlugs && filter.workAreaSlugs.length > 0) {
    result = result.filter((wp) => wp.workAreaSlugs?.some((slug) => filter.workAreaSlugs!.includes(slug)));
  }

  if (filter.statuses && filter.statuses.length > 0) {
    result = result.filter((wp) => filter.statuses!.includes(wp.status));
  }

  if (filter.materials && filter.materials.length > 0) {
    result = result.filter((wp) => wp.materials.some((m) => filter.materials!.includes(m)));
  }

  if (filter.tags && filter.tags.length > 0) {
    result = result.filter((wp) => wp.tags.some((t) => filter.tags!.includes(t)));
  }

  if (filter.hasGroups === true) {
    result = result.filter((wp) => (wp.groupCount ?? 0) > 0);
  }

  if (filter.groupNames && filter.groupNames.length > 0) {
    const terms = filter.groupNames.map((t) => t.toLowerCase());
    result = result.filter(
      (wp) => wp.groups?.some((g) => terms.some((term) => g.name.toLowerCase().includes(term))) ?? false
    );
  }

  if (filter.searchTerm) {
    const term = filter.searchTerm.toLowerCase();
    result = result.filter(
      (wp) =>
        wp.name.toLowerCase().includes(term) ||
        wp.packageId.toLowerCase().includes(term) ||
        getProjectById(wp.projectId)?.name.toLowerCase().includes(term) ||
        wp.tags.some((t) => t.toLowerCase().includes(term)) ||
        wp.description?.toLowerCase().includes(term) ||
        wp.status.toLowerCase().includes(term) ||
        wp.workshopAssignments.some((a) => getWorkshopName(a.workshopSlug).toLowerCase().includes(term)) ||
        wp.workAreaSlugs?.some((slug) => getWorkAreaName(slug).toLowerCase().includes(term)) ||
        wp.materials.some((m) => m.toLowerCase().includes(term))
    );
  }

  if (filter.packageIdSearch) {
    const packageIdTerm = filter.packageIdSearch.toLowerCase();
    result = result.filter((wp) => wp.packageId.toLowerCase().includes(packageIdTerm));
  }

  if (filter.dueDateRange && filter.dueDateRange !== 'all') {
    const now = new Date();

    switch (filter.dueDateRange) {
      case 'overdue':
        result = result.filter((wp) => wp.needByDate < now && wp.status !== 'Completed');
        break;
      case 'today': {
        const dayStart = startOfDay(now);
        const dayEnd = endOfDay(now);
        result = result.filter((wp) => wp.needByDate >= dayStart && wp.needByDate <= dayEnd);
        break;
      }
      case '7days':
      case '10days':
      case '30days':
      case '60days': {
        const days = ROLLING_DAY_PRESETS[filter.dueDateRange];
        if (days) {
          const windowEnd = addDaysEndOfDay(now, days);
          result = result.filter((wp) => wp.needByDate >= now && wp.needByDate <= windowEnd);
        }
        break;
      }
      case 'this-week': {
        const startOfWeek = new Date(now);
        const day = startOfWeek.getDay();
        startOfWeek.setDate(startOfWeek.getDate() - day + (day === 0 ? -6 : 1));
        startOfWeek.setHours(0, 0, 0, 0);
        const endOfWeek = new Date(startOfWeek);
        endOfWeek.setDate(endOfWeek.getDate() + 6);
        endOfWeek.setHours(23, 59, 59, 999);
        result = result.filter(
          (wp) => wp.needByDate >= startOfWeek && wp.needByDate <= endOfWeek && wp.status !== 'Completed'
        );
        break;
      }
      case 'next-week': {
        const nextWeekStart = new Date(now);
        const d = nextWeekStart.getDay();
        nextWeekStart.setDate(nextWeekStart.getDate() - d + (d === 0 ? -6 : 1) + 7);
        nextWeekStart.setHours(0, 0, 0, 0);
        const nextWeekEnd = new Date(nextWeekStart);
        nextWeekEnd.setDate(nextWeekEnd.getDate() + 6);
        nextWeekEnd.setHours(23, 59, 59, 999);
        result = result.filter((wp) => wp.needByDate >= nextWeekStart && wp.needByDate <= nextWeekEnd);
        break;
      }
      case 'this-month': {
        const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
        const monthEnd = new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59, 999);
        result = result.filter((wp) => wp.needByDate >= monthStart && wp.needByDate <= monthEnd);
        break;
      }
      default:
        break;
    }
  }

  if (filter.needByDateFrom) {
    const fromDate = new Date(filter.needByDateFrom);
    if (!isNaN(fromDate.getTime())) {
      fromDate.setHours(0, 0, 0, 0);
      result = result.filter((wp) => wp.needByDate >= fromDate);
    }
  }

  if (filter.needByDateTo) {
    const toDate = new Date(filter.needByDateTo);
    if (!isNaN(toDate.getTime())) {
      toDate.setHours(23, 59, 59, 999);
      result = result.filter((wp) => wp.needByDate <= toDate);
    }
  }

  if (filter.vdcDueDateFrom) {
    const fromDate = new Date(filter.vdcDueDateFrom);
    if (!isNaN(fromDate.getTime())) {
      fromDate.setHours(0, 0, 0, 0);
      result = result.filter((wp) => wp.vdcDueDate && wp.vdcDueDate >= fromDate);
    }
  }
  if (filter.vdcDueDateTo) {
    const toDate = new Date(filter.vdcDueDateTo);
    if (!isNaN(toDate.getTime())) {
      toDate.setHours(23, 59, 59, 999);
      result = result.filter((wp) => wp.vdcDueDate && wp.vdcDueDate <= toDate);
    }
  }

  if (filter.fabricationStartDateFrom) {
    const fromDate = new Date(filter.fabricationStartDateFrom);
    if (!isNaN(fromDate.getTime())) {
      fromDate.setHours(0, 0, 0, 0);
      result = result.filter((wp) => wp.fabricationStartDate && wp.fabricationStartDate >= fromDate);
    }
  }
  if (filter.fabricationStartDateTo) {
    const toDate = new Date(filter.fabricationStartDateTo);
    if (!isNaN(toDate.getTime())) {
      toDate.setHours(23, 59, 59, 999);
      result = result.filter((wp) => wp.fabricationStartDate && wp.fabricationStartDate <= toDate);
    }
  }

  if (filter.isReleasedToShop !== undefined) {
    result = result.filter((wp) => wp.isReleasedToShop === filter.isReleasedToShop);
  }

  if (filter.isOnHold !== undefined) {
    result = result.filter((wp) => wp.isOnHold === filter.isOnHold);
  }

  if (filter.isAtRisk !== undefined) {
    result = result.filter((wp) => wp.isAtRisk === filter.isAtRisk);
  }

  if (filter.isAssigned !== undefined) {
    if (filter.isAssigned) {
      result = result.filter(
        (wp) => (wp.workAreaSlugs && wp.workAreaSlugs.length > 0) || wp.workshopAssignments.length > 0
      );
    } else {
      result = result.filter(
        (wp) => (!wp.workAreaSlugs || wp.workAreaSlugs.length === 0) && wp.workshopAssignments.length === 0
      );
    }
  }

  return result;
}
