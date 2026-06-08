import type { IFabItem } from '@hcworkspace/fabui-design/shared/data-access';
import type { WorkPackage } from '@hcworkspace/fabui-design/work-packages/data-access';
import {
  countFabricationScopeElements,
  filterUnassignedWorkPackages,
  mapWorkPackageToFabItem,
} from './work-package-utils';

describe('work-package-utils', () => {
  const baseWp = (): WorkPackage =>
    ({
      id: 'wp-test-1',
      name: 'HWS-001',
      packageId: 'HWS-001',
      projectId: 'PROJ-001',
      status: 'Draft',
      priority: 1,
      workshopAssignments: [{ workshopSlug: 'pipe-shop', assignedAt: new Date(), isPrimary: true }],
      assemblyCount: 0,
      progress: 0,
      completedItems: 0,
      totalItems: 0,
      tags: ['Piping'],
      workAreaSlugs: [],
      materials: [],
      createdAt: new Date('2026-01-01'),
      updatedAt: new Date('2026-01-01'),
      isReleasedToShop: false,
      groupCount: 0,
    }) as WorkPackage;

  describe('mapWorkPackageToFabItem', () => {
    it('should map list work package to fabrication item when converting for viewer import', () => {
      // Arrange
      const wp = baseWp();

      // Act
      const fabItem = mapWorkPackageToFabItem(wp, '#aa1818');

      // Assert
      expect(fabItem.fabItemType).toBe('wp');
      expect(fabItem.id).toBe('wp-test-1');
      expect(fabItem.name).toBe('HWS-001');
      expect(fabItem.workPackageColor).toBe('#aa1818');
      expect(fabItem.workshopSlug).toBe('pipe-shop');
      expect(fabItem.fabDataWorkPackage?.status).toBe('Draft');
      expect(fabItem.children).toEqual([]);
    });
  });

  describe('countFabricationScopeElements', () => {
    it('should count unique assembly and loose element ids when computing scope', () => {
      // Arrange
      const assemblies: IFabItem[] = [
        { fabItemType: 'assembly', id: 'asm-1', name: 'A1', itemIds: ['e1', 'e2'] },
        { fabItemType: 'assembly', id: 'asm-2', name: 'A2', itemIds: ['e3'] },
      ];

      // Act
      const total = countFabricationScopeElements(['asm-1'], ['e2', 'e4'], assemblies);

      // Assert
      expect(total).toBe(3);
    });
  });

  describe('filterUnassignedWorkPackages', () => {
    it('should return empty list when corsa project is unknown', () => {
      // Act
      const result = filterUnassignedWorkPackages([baseWp()], undefined, new Set());

      // Assert
      expect(result).toEqual([]);
    });

    it('should include pending placeholders for the active project only', () => {
      // Arrange
      const pending = baseWp();
      const assigned = { ...baseWp(), id: 'wp-assigned', assemblyCount: 2, totalItems: 5 };
      const otherProject = { ...baseWp(), id: 'wp-other', projectId: 'PROJ-002' };

      // Act
      const result = filterUnassignedWorkPackages(
        [pending, assigned, otherProject],
        'PROJ-001',
        new Set()
      );

      // Assert
      expect(result).toEqual([pending]);
    });

    it('should exclude work packages already loaded in the viewer store', () => {
      // Arrange
      const pending = baseWp();

      // Act
      const result = filterUnassignedWorkPackages([pending], 'PROJ-001', new Set([pending.id]));

      // Assert
      expect(result).toEqual([]);
    });
  });
});
