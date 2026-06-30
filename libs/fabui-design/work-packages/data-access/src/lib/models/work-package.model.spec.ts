import { isWorkPackagePendingModelDefinition, canOpenWorkPackageFocusView, WorkPackage, DEFAULT_DEPARTMENT_STATUS } from './work-package.model';

function baseWp(overrides: Partial<WorkPackage>): WorkPackage {
  return {
    id: 'wp-1',
    name: 'Test',
    priority: 1,
    packageId: 'WP-1',
    projectId: 'p1',
    status: 'Draft',
    workshopAssignments: [],
    assemblyCount: 0,
    progress: 0,
    completedItems: 0,
    totalItems: 0,
    tags: [],
    workAreaSlugs: [],
    materials: [],
    createdAt: new Date(),
    updatedAt: new Date(),
    isReleasedToShop: false,
    departmentStatus: DEFAULT_DEPARTMENT_STATUS,
    ...overrides,
  };
}

describe('isWorkPackagePendingModelDefinition', () => {
  it('is true when there are no assemblies and no items', () => {
    expect(isWorkPackagePendingModelDefinition(baseWp({ assemblyCount: 0, totalItems: 0 }))).toBe(true);
  });

  it('is false when assembly count is non-zero', () => {
    expect(isWorkPackagePendingModelDefinition(baseWp({ assemblyCount: 1, totalItems: 0 }))).toBe(false);
  });

  it('is false when total items is non-zero', () => {
    expect(isWorkPackagePendingModelDefinition(baseWp({ assemblyCount: 0, totalItems: 5 }))).toBe(false);
  });
});

describe('canOpenWorkPackageFocusView', () => {
  it('should allow focus when runtime model key exists even if counts are zero', () => {
    // Arrange
    const wp = baseWp({ assemblyCount: 0, totalItems: 0 });

    // Act
    const result = canOpenWorkPackageFocusView(wp, 'model-file-id');

    // Assert
    expect(result).toBe(true);
  });

  it('should block focus when placeholder has no runtime model key', () => {
    // Arrange
    const wp = baseWp({ assemblyCount: 0, totalItems: 0 });

    // Act
    const result = canOpenWorkPackageFocusView(wp);

    // Assert
    expect(result).toBe(false);
  });

  it('should allow focus when seed model exists even if counts are zero', () => {
    const wp = baseWp({ assemblyCount: 0, totalItems: 0 });

    const result = canOpenWorkPackageFocusView(wp, undefined, true);

    expect(result).toBe(true);
  });

  it('should block focus when pending model has neither runtime key nor seed model', () => {
    const wp = baseWp({ assemblyCount: 0, totalItems: 0 });

    const result = canOpenWorkPackageFocusView(wp, null, false);

    expect(result).toBe(false);
  });
});
