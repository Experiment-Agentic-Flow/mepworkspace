import { DEFAULT_DEPARTMENT_STATUS, WorkPackage } from '../models/work-package.model';
import { applyWorkPackageFilters } from './apply-work-package-filters';

function baseWp(overrides: Partial<WorkPackage> = {}): WorkPackage {
  return {
    id: 'wp-1',
    name: 'Copper Run',
    priority: 1,
    packageId: 'WP-1001',
    projectId: 'project-1',
    status: 'In Progress',
    workshopAssignments: [{ workshopSlug: 'pipe-shop', assignedAt: new Date() }],
    assemblyCount: 1,
    progress: 0,
    completedItems: 0,
    totalItems: 1,
    tags: ['Piping'],
    workAreaSlugs: ['copper'],
    materials: ['Copper'],
    createdAt: new Date(),
    updatedAt: new Date(),
    isReleasedToShop: true,
    isOnHold: false,
    isAtRisk: false,
    departmentStatus: DEFAULT_DEPARTMENT_STATUS,
    ...overrides,
  };
}

describe('applyWorkPackageFilters', () => {
  const packages = [
    baseWp(),
    baseWp({
      id: 'wp-2',
      name: 'Steel Header',
      packageId: 'WP-1002',
      status: 'Ready for Fab',
      materials: ['Carbon'],
      workAreaSlugs: ['carbon-steel'],
      workshopAssignments: [{ workshopSlug: 'sheet-shop', assignedAt: new Date() }],
    }),
    baseWp({
      id: 'wp-3',
      name: 'Draft Package',
      packageId: 'WP-1003',
      status: 'Draft',
    }),
  ];

  it('filters by status', () => {
    const result = applyWorkPackageFilters(packages, { statuses: ['In Progress'] });
    expect(result.map((wp) => wp.id)).toEqual(['wp-1']);
  });

  it('filters by search term', () => {
    const result = applyWorkPackageFilters(packages, { searchTerm: 'steel' });
    expect(result.map((wp) => wp.id)).toEqual(['wp-2']);
  });

  it('filters by workshop slug', () => {
    const result = applyWorkPackageFilters(packages, { workshopSlugs: ['sheet-shop'] });
    expect(result.map((wp) => wp.id)).toEqual(['wp-2']);
  });

  it('filters due today by calendar day', () => {
    const today = new Date();
    const start = new Date(today);
    start.setHours(0, 0, 0, 0);
    const earlierToday = new Date(today);
    earlierToday.setHours(1, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    const wps = [
      baseWp({ id: 'due-today', needByDate: earlierToday }),
      baseWp({ id: 'due-tomorrow', needByDate: tomorrow }),
    ];

    const result = applyWorkPackageFilters(wps, { dueDateRange: 'today' });
    expect(result.map((wp) => wp.id)).toEqual(['due-today']);
  });

  it('filters rolling day presets from now forward', () => {
    const now = new Date();
    const inFiveDays = new Date(now);
    inFiveDays.setDate(inFiveDays.getDate() + 5);
    inFiveDays.setHours(12, 0, 0, 0);
    const inEightDays = new Date(now);
    inEightDays.setDate(inEightDays.getDate() + 8);
    inEightDays.setHours(12, 0, 0, 0);
    const inTwelveDays = new Date(now);
    inTwelveDays.setDate(inTwelveDays.getDate() + 12);
    inTwelveDays.setHours(12, 0, 0, 0);
    const overdue = new Date(now);
    overdue.setDate(overdue.getDate() - 2);

    const wps = [
      baseWp({ id: 'overdue', needByDate: overdue }),
      baseWp({ id: 'soon', needByDate: inFiveDays }),
      baseWp({ id: 'mid', needByDate: inEightDays }),
      baseWp({ id: 'later', needByDate: inTwelveDays }),
    ];

    const sevenDayResult = applyWorkPackageFilters(wps, { dueDateRange: '7days' });
    expect(sevenDayResult.map((wp) => wp.id)).toEqual(['soon']);

    const tenDayResult = applyWorkPackageFilters(wps, { dueDateRange: '10days' });
    expect(tenDayResult.map((wp) => wp.id)).toEqual(['soon', 'mid']);
  });
});
