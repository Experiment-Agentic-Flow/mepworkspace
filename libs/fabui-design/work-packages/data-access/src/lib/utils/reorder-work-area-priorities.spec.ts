import { DEFAULT_DEPARTMENT_STATUS, WorkPackage } from '../models/work-package.model';
import { reorderWorkAreaPriorities } from './reorder-work-area-priorities';

const WORK_AREA = 'copper';

function baseWp(overrides: Partial<WorkPackage> = {}): WorkPackage {
  return {
    id: 'wp-a',
    name: 'Package A',
    priority: 10,
    packageId: 'WP-A',
    projectId: 'project-1',
    status: 'Released to Shop',
    workshopAssignments: [],
    assemblyCount: 1,
    progress: 0,
    completedItems: 0,
    totalItems: 1,
    tags: [],
    workAreaSlugs: [WORK_AREA],
    materials: ['Copper'],
    createdAt: new Date(),
    updatedAt: new Date(),
    isReleasedToShop: true,
    isOnHold: false,
    isAtRisk: false,
    departmentStatus: DEFAULT_DEPARTMENT_STATUS,
    groupCount: 0,
    ...overrides,
  };
}

function priorityMap(packages: WorkPackage[]): Record<string, number> {
  return Object.fromEntries(packages.map((wp) => [wp.id, wp.priority]));
}

describe('reorderWorkAreaPriorities', () => {
  const packages = [
    baseWp({ id: 'wp-a', priority: 10 }),
    baseWp({ id: 'wp-b', priority: 20 }),
    baseWp({ id: 'wp-c', priority: 30 }),
    baseWp({
      id: 'wp-other',
      priority: 5,
      workAreaSlugs: ['carbon-steel'],
      materials: ['Carbon'],
    }),
  ];

  it('moves bottom card to top by permuting priority slots', () => {
    const result = reorderWorkAreaPriorities(packages, WORK_AREA, ['wp-c', 'wp-a', 'wp-b']);

    expect(priorityMap(result)).toEqual({
      'wp-c': 10,
      'wp-a': 20,
      'wp-b': 30,
      'wp-other': 5,
    });
  });

  it('moves top card to bottom by permuting priority slots', () => {
    const result = reorderWorkAreaPriorities(packages, WORK_AREA, ['wp-b', 'wp-c', 'wp-a']);

    expect(priorityMap(result)).toEqual({
      'wp-b': 10,
      'wp-c': 20,
      'wp-a': 30,
      'wp-other': 5,
    });
  });

  it('moves bottom card to middle by permuting priority slots', () => {
    const result = reorderWorkAreaPriorities(packages, WORK_AREA, ['wp-a', 'wp-c', 'wp-b']);

    expect(priorityMap(result)).toEqual({
      'wp-a': 10,
      'wp-c': 20,
      'wp-b': 30,
      'wp-other': 5,
    });
  });

  it('does not change packages in other work areas', () => {
    const result = reorderWorkAreaPriorities(packages, WORK_AREA, ['wp-c', 'wp-a', 'wp-b']);
    const other = result.find((wp) => wp.id === 'wp-other');

    expect(other?.priority).toBe(5);
    expect(other?.workAreaSlugs).toEqual(['carbon-steel']);
  });

  it('returns the same array reference when orderedIds length does not match', () => {
    const result = reorderWorkAreaPriorities(packages, WORK_AREA, ['wp-a', 'wp-b']);

    expect(result).toBe(packages);
  });

  it('returns the same array reference when orderedIds include unknown ids', () => {
    const result = reorderWorkAreaPriorities(packages, WORK_AREA, ['wp-a', 'wp-b', 'wp-missing']);

    expect(result).toBe(packages);
  });

  it('returns the same array reference when work area has no packages', () => {
    const result = reorderWorkAreaPriorities(packages, 'pvc', ['wp-a']);

    expect(result).toBe(packages);
  });
});
