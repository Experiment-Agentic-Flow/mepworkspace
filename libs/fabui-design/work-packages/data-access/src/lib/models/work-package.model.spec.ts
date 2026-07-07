import {
  isWorkPackagePendingModelDefinition,
  canOpenWorkPackageFocusView,
  WorkPackage,
  DEFAULT_DEPARTMENT_STATUS,
  UNASSIGNED_ESTIMATED_HOURS_KEY,
  getEstimatedHoursForArea,
  sumEstimatedHoursForColumn,
  formatEstimatedHoursLabel,
  STATUS_CONFIG,
  getWorkPackageAssemblyProgressSummary,
  isWorkPackageUnassignedOnBoard,
  canSplitWorkPackageOnBoard,
} from './work-package.model';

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
    isOnHold: false,
    isAtRisk: false,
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

describe('estimated hours helpers', () => {
  it('returns 0 when no hours are set', () => {
    expect(getEstimatedHoursForArea(baseWp({}), 'copper')).toBe(0);
    expect(getEstimatedHoursForArea(baseWp({}))).toBe(0);
  });

  it('reads hours for a work area slug', () => {
    const wp = baseWp({
      estimatedHoursByWorkArea: { copper: 25, 'carbon-steel': 40 },
    });

    expect(getEstimatedHoursForArea(wp, 'copper')).toBe(25);
    expect(getEstimatedHoursForArea(wp, 'carbon-steel')).toBe(40);
  });

  it('reads unassigned hours with the unassigned key', () => {
    const wp = baseWp({
      estimatedHoursByWorkArea: { [UNASSIGNED_ESTIMATED_HOURS_KEY]: 80 },
    });

    expect(getEstimatedHoursForArea(wp)).toBe(80);
  });

  it('sums column hours excluding placeholders', () => {
    const packages = [
      baseWp({
        assemblyCount: 2,
        estimatedHoursByWorkArea: { copper: 10 },
      }),
      baseWp({
        id: 'wp-2',
        assemblyCount: 0,
        totalItems: 0,
        estimatedHoursByWorkArea: { copper: 50 },
      }),
      baseWp({
        id: 'wp-3',
        assemblyCount: 1,
        estimatedHoursByWorkArea: { copper: 15 },
      }),
    ];

    expect(sumEstimatedHoursForColumn(packages, 'copper')).toBe(25);
  });

  it('formats hour labels', () => {
    expect(formatEstimatedHoursLabel(0)).toBe('0 hrs');
    expect(formatEstimatedHoursLabel(1)).toBe('1 hr');
    expect(formatEstimatedHoursLabel(25)).toBe('25 hrs');
    expect(formatEstimatedHoursLabel(-3)).toBe('0 hrs');
  });

  it('formats compact hour labels for collapsed columns', () => {
    expect(formatEstimatedHoursLabel(0, true)).toBe('0 h');
    expect(formatEstimatedHoursLabel(1, true)).toBe('1 h');
    expect(formatEstimatedHoursLabel(25, true)).toBe('25 h');
    expect(formatEstimatedHoursLabel(162, true)).toBe('162 h');
  });
});

describe('board assignment helpers', () => {
  const pipeShopSlugs = new Set(['copper', 'carbon-steel', 'pvc', 'hangers']);

  it('treats a WP as unassigned when it has no slugs for the selected workshop', () => {
    const wp = baseWp({ workAreaSlugs: ['duct'] });
    expect(isWorkPackageUnassignedOnBoard(wp, pipeShopSlugs)).toBe(true);
  });

  it('treats a WP as assigned when it has a slug for the selected workshop', () => {
    const wp = baseWp({ workAreaSlugs: ['copper'] });
    expect(isWorkPackageUnassignedOnBoard(wp, pipeShopSlugs)).toBe(false);
  });

  it('allows split only for board-unassigned, non-split WPs', () => {
    const wp = baseWp({ workAreaSlugs: ['duct'] });
    expect(canSplitWorkPackageOnBoard(wp, pipeShopSlugs)).toBe(true);
    expect(canSplitWorkPackageOnBoard({ ...wp, isSplit: true }, pipeShopSlugs)).toBe(false);
    expect(canSplitWorkPackageOnBoard(baseWp({ workAreaSlugs: ['copper'] }), pipeShopSlugs)).toBe(false);
  });
});

describe('STATUS_CONFIG', () => {
  it('uses distinct hues for adjacent lifecycle stages', () => {
    expect(STATUS_CONFIG['Released to Shop'].bgColor).not.toBe(STATUS_CONFIG['In Progress'].bgColor);
    expect(STATUS_CONFIG['Released to Shop'].textColor).not.toBe(STATUS_CONFIG['In Progress'].textColor);
  });

  it('maps In Progress to warning semantics with amber badge', () => {
    expect(STATUS_CONFIG['In Progress'].color).toBe('warning');
    expect(STATUS_CONFIG['In Progress'].bgColor).toBe('#fbad26');
    expect(STATUS_CONFIG['In Progress'].textColor).toBe('#171c1e');
  });

  it('uses solid status colors on badge backgrounds', () => {
    expect(STATUS_CONFIG['Released to Shop'].bgColor).toBe('#0063a3');
    expect(STATUS_CONFIG['Released to Shop'].textColor).toBe('#ffffff');
    expect(STATUS_CONFIG.Completed.bgColor).toBe('#1e8a44');
  });
});

describe('getWorkPackageAssemblyProgressSummary', () => {
  it('prefers seed assembly progress when present', () => {
    const progress = getWorkPackageAssemblyProgressSummary(
      baseWp({ seedAssemblyProgress: { completed: 4, total: 12 } })
    );

    expect(progress).toEqual({ completed: 4, total: 12, percent: 33 });
  });

  it('uses completed and total items when available', () => {
    const progress = getWorkPackageAssemblyProgressSummary(
      baseWp({ completedItems: 2, totalItems: 5, assemblyCount: 0 })
    );

    expect(progress).toEqual({ completed: 2, total: 5, percent: 40 });
  });
});
