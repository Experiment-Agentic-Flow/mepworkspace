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

  it('resolves project name via context for search', () => {
    const result = applyWorkPackageFilters(
      packages,
      { searchTerm: 'miller' },
      {
        getProjectById: (id) =>
          id === 'project-1' ? { id, name: 'Miller Tower', color: '#000' } as never : undefined,
      }
    );
    expect(result.length).toBe(3);
  });
});
