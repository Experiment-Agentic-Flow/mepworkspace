/**
 * Assembly Selectors Unit Tests
 *
 * Tests for all assembly NgRx selectors.
 */

import { AssemblyStatusType, DomainType, IFabItem } from '../../models/assembly.model';
import { AssemblyState, initialAssemblyState } from './assembly.reducer';
import * as AssemblySelectors from './assembly.selectors';

describe('Assembly Selectors', () => {
  // ============================================
  // TEST DATA
  // ============================================

  const mockModelItem1: IFabItem = {
    id: 'model-1',
    name: 'Model 1',
    fabItemType: 'model',
    domain: DomainType.None,
    children: [],
  };

  const mockAssembly1: IFabItem = {
    id: 'assembly-1',
    name: 'Assembly 1',
    fabItemType: 'assembly',
    domain: DomainType.Pipe,
    assemblyColor: '#FF0000',
    workPackageId: 'wp-1',
    fabDataAssembly: {
      ready: true,
      assemblyStatus: AssemblyStatusType.ReadyForFabrication,
    },
    children: [],
  };

  const mockAssembly2: IFabItem = {
    id: 'assembly-2',
    name: 'Assembly 2',
    fabItemType: 'assembly',
    domain: DomainType.Duct,
    assemblyColor: '#00FF00',
    fabDataAssembly: {
      ready: true,
      assemblyStatus: AssemblyStatusType.InFabrication,
    },
    children: [],
  };

  const mockAssembly3: IFabItem = {
    id: 'assembly-3',
    name: 'Assembly 3',
    fabItemType: 'assembly',
    domain: DomainType.Pipe,
    assemblyColor: '#0000FF',
    fabDataAssembly: {
      ready: false,
      assemblyStatus: AssemblyStatusType.None,
    },
    children: [],
  };

  const mockWorkPackage1: IFabItem = {
    id: 'wp-1',
    name: 'Work Package 1',
    fabItemType: 'wp',
    domain: DomainType.None,
    children: [],
  };

  const mockWorkPackage2: IFabItem = {
    id: 'wp-2',
    name: 'Work Package 2',
    fabItemType: 'wp',
    domain: DomainType.None,
    children: [],
  };

  const mockModelWithAssemblies: IFabItem = {
    ...mockModelItem1,
    children: [mockAssembly1, mockAssembly2, mockAssembly3],
  };

  const mockState: AssemblyState = {
    ...initialAssemblyState,
    modelItems: [mockModelWithAssemblies],
    assemblyMap: {
      'assembly-1': mockAssembly1,
      'assembly-2': mockAssembly2,
      'assembly-3': mockAssembly3,
    },
    workPackageMap: {
      'wp-1': mockWorkPackage1,
      'wp-2': mockWorkPackage2,
    },
    selectedElementIds: ['elem-1', 'elem-2'],
    activeAssemblyId: 'assembly-1',
    highlightedAssemblyId: 'assembly-2',
    highlightColor: '#FFFF00',
    isolatedAssemblyId: 'assembly-3',
    viewMode: 'grid',
    panelType: 'create',
    pendingAssemblyName: 'New Assembly',
    loading: false,
    previewLoading: true,
    suggestionsLoading: false,
    workPackageLoading: false,
    error: null,
    workPackageError: null,
  };

  const mockRootState = {
    assemblyState: mockState,
  };

  // ============================================
  // FEATURE SELECTOR
  // ============================================

  describe('selectAssemblyState', () => {
    it('should select the assembly state', () => {
      const result = AssemblySelectors.selectAssemblyState(mockRootState);
      expect(result).toEqual(mockState);
    });
  });

  // ============================================
  // BASIC SELECTORS
  // ============================================

  describe('Basic Selectors', () => {
    it('selectModelItems should return model items', () => {
      const result = AssemblySelectors.selectModelItems.projector(mockState);
      expect(result).toEqual([mockModelWithAssemblies]);
    });

    it('selectAssemblyMap should return assembly map', () => {
      const result = AssemblySelectors.selectAssemblyMap.projector(mockState);
      expect(result).toEqual(mockState.assemblyMap);
      expect(result['assembly-1']).toEqual(mockAssembly1);
    });

    it('selectSelectedElementIds should return selected element IDs', () => {
      const result = AssemblySelectors.selectSelectedElementIds.projector(mockState);
      expect(result).toEqual(['elem-1', 'elem-2']);
    });

    it('selectActiveAssemblyId should return active assembly ID', () => {
      const result = AssemblySelectors.selectActiveAssemblyId.projector(mockState);
      expect(result).toBe('assembly-1');
    });

    it('selectCurrentPreview should return current preview', () => {
      const result = AssemblySelectors.selectCurrentPreview.projector(mockState);
      expect(result).toBeNull();
    });

    it('selectSuggestions should return suggestions', () => {
      const result = AssemblySelectors.selectSuggestions.projector(mockState);
      expect(result).toEqual([]);
    });

    it('selectViewMode should return view mode', () => {
      const result = AssemblySelectors.selectViewMode.projector(mockState);
      expect(result).toBe('grid');
    });

    it('selectPanelType should return panel type', () => {
      const result = AssemblySelectors.selectPanelType.projector(mockState);
      expect(result).toBe('create');
    });

    it('selectPendingAssemblyName should return pending assembly name', () => {
      const result = AssemblySelectors.selectPendingAssemblyName.projector(mockState);
      expect(result).toBe('New Assembly');
    });

    it('selectHighlightedAssemblyId should return highlighted assembly ID', () => {
      const result = AssemblySelectors.selectHighlightedAssemblyId.projector(mockState);
      expect(result).toBe('assembly-2');
    });

    it('selectHighlightColor should return highlight color', () => {
      const result = AssemblySelectors.selectHighlightColor.projector(mockState);
      expect(result).toBe('#FFFF00');
    });

    it('selectIsolatedAssemblyId should return isolated assembly ID', () => {
      const result = AssemblySelectors.selectIsolatedAssemblyId.projector(mockState);
      expect(result).toBe('assembly-3');
    });
  });

  // ============================================
  // LOADING & ERROR SELECTORS
  // ============================================

  describe('Loading & Error Selectors', () => {
    it('selectLoading should return loading state', () => {
      const result = AssemblySelectors.selectLoading.projector(mockState);
      expect(result).toBe(false);
    });

    it('selectPreviewLoading should return preview loading state', () => {
      const result = AssemblySelectors.selectPreviewLoading.projector(mockState);
      expect(result).toBe(true);
    });

    it('selectSuggestionsLoading should return suggestions loading state', () => {
      const result = AssemblySelectors.selectSuggestionsLoading.projector(mockState);
      expect(result).toBe(false);
    });

    it('selectWorkPackageLoading should return work package loading state', () => {
      const result = AssemblySelectors.selectWorkPackageLoading.projector(mockState);
      expect(result).toBe(false);
    });

    it('selectWorkPackageError should return work package error', () => {
      const result = AssemblySelectors.selectWorkPackageError.projector(mockState);
      expect(result).toBeNull();
    });

    it('selectError should return error', () => {
      const result = AssemblySelectors.selectError.projector(mockState);
      expect(result).toBeNull();
    });
  });

  // ============================================
  // WORK PACKAGE SELECTORS
  // ============================================

  describe('Work Package Selectors', () => {
    it('selectWorkPackageMap should return work package map', () => {
      const result = AssemblySelectors.selectWorkPackageMap.projector(mockState);
      expect(result).toEqual(mockState.workPackageMap);
      expect(Object.keys(result)).toHaveLength(2);
    });

    it('selectAllWorkPackages should return all work packages as array', () => {
      const result = AssemblySelectors.selectAllWorkPackages.projector(mockState.workPackageMap);
      expect(result).toHaveLength(2);
      expect(result).toContain(mockWorkPackage1);
      expect(result).toContain(mockWorkPackage2);
    });

    it('selectAllWorkPackages should filter out non-wp items', () => {
      const mixedMap = {
        ...mockState.workPackageMap,
        'assembly-1': mockAssembly1,
      };
      const result = AssemblySelectors.selectAllWorkPackages.projector(mixedMap);
      expect(result).toHaveLength(2);
      expect(result.every((item) => item.fabItemType === 'wp')).toBe(true);
    });
  });

  // ============================================
  // DERIVED SELECTORS
  // ============================================

  describe('Derived Selectors', () => {
    describe('selectActiveAssembly', () => {
      it('should return active assembly when activeId is set', () => {
        const result = AssemblySelectors.selectActiveAssembly.projector(mockState.assemblyMap, 'assembly-1');
        expect(result).toEqual(mockAssembly1);
      });

      it('should return null when activeId is null', () => {
        const result = AssemblySelectors.selectActiveAssembly.projector(mockState.assemblyMap, null);
        expect(result).toBeNull();
      });

      it('should return null when activeId not found in map', () => {
        const result = AssemblySelectors.selectActiveAssembly.projector(mockState.assemblyMap, 'non-existent');
        expect(result).toBeNull();
      });
    });

    describe('selectAllAssemblies', () => {
      it('should return all assemblies from model items', () => {
        const result = AssemblySelectors.selectAllAssemblies.projector([mockModelWithAssemblies]);
        expect(result).toHaveLength(3);
        expect(result).toContain(mockAssembly1);
        expect(result).toContain(mockAssembly2);
        expect(result).toContain(mockAssembly3);
      });

      it('should return empty array when no model items', () => {
        const result = AssemblySelectors.selectAllAssemblies.projector([]);
        expect(result).toEqual([]);
      });

      it('should handle multiple models', () => {
        const model2: IFabItem = {
          ...mockModelItem1,
          id: 'model-2',
          children: [mockAssembly1],
        };
        const result = AssemblySelectors.selectAllAssemblies.projector([mockModelWithAssemblies, model2]);
        expect(result).toHaveLength(4);
      });
    });

    describe('selectAssemblyCount', () => {
      it('should return total assembly count', () => {
        const assemblies = [mockAssembly1, mockAssembly2, mockAssembly3];
        const result = AssemblySelectors.selectAssemblyCount.projector(assemblies);
        expect(result).toBe(3);
      });

      it('should return 0 when no assemblies', () => {
        const result = AssemblySelectors.selectAssemblyCount.projector([]);
        expect(result).toBe(0);
      });
    });

    describe('selectAssembliesByDomain', () => {
      it('should filter assemblies by Pipe domain', () => {
        const assemblies = [mockAssembly1, mockAssembly2, mockAssembly3];
        const selector = AssemblySelectors.selectAssembliesByDomain(DomainType.Pipe);
        const result = selector.projector(assemblies);
        expect(result).toHaveLength(2);
        expect(result).toContain(mockAssembly1);
        expect(result).toContain(mockAssembly3);
      });

      it('should filter assemblies by Duct domain', () => {
        const assemblies = [mockAssembly1, mockAssembly2, mockAssembly3];
        const selector = AssemblySelectors.selectAssembliesByDomain(DomainType.Duct);
        const result = selector.projector(assemblies);
        expect(result).toHaveLength(1);
        expect(result).toContain(mockAssembly2);
      });

      it('should return empty array when no matches', () => {
        const assemblies = [mockAssembly1, mockAssembly2];
        const selector = AssemblySelectors.selectAssembliesByDomain(DomainType.Electrical);
        const result = selector.projector(assemblies);
        expect(result).toEqual([]);
      });
    });

    describe('selectAssembliesByStatus', () => {
      it('should filter assemblies by ReadyForFabrication status', () => {
        const assemblies = [mockAssembly1, mockAssembly2, mockAssembly3];
        const selector = AssemblySelectors.selectAssembliesByStatus(AssemblyStatusType.ReadyForFabrication);
        const result = selector.projector(assemblies);
        expect(result).toHaveLength(1);
        expect(result).toContain(mockAssembly1);
      });

      it('should filter assemblies by InFabrication status', () => {
        const assemblies = [mockAssembly1, mockAssembly2, mockAssembly3];
        const selector = AssemblySelectors.selectAssembliesByStatus(AssemblyStatusType.InFabrication);
        const result = selector.projector(assemblies);
        expect(result).toHaveLength(1);
        expect(result).toContain(mockAssembly2);
      });

      it('should return empty array when no matches', () => {
        const assemblies = [mockAssembly1, mockAssembly2];
        const selector = AssemblySelectors.selectAssembliesByStatus(AssemblyStatusType.Fabricated);
        const result = selector.projector(assemblies);
        expect(result).toEqual([]);
      });
    });

    describe('selectAssembliesByWorkPackage', () => {
      it('should filter assemblies by work package ID', () => {
        const assemblies = [mockAssembly1, mockAssembly2, mockAssembly3];
        const selector = AssemblySelectors.selectAssembliesByWorkPackage('wp-1');
        const result = selector.projector(assemblies);
        expect(result).toHaveLength(1);
        expect(result).toContain(mockAssembly1);
      });

      it('should return empty array when no assemblies in work package', () => {
        const assemblies = [mockAssembly1, mockAssembly2];
        const selector = AssemblySelectors.selectAssembliesByWorkPackage('wp-999');
        const result = selector.projector(assemblies);
        expect(result).toEqual([]);
      });
    });

    describe('selectUnassignedAssemblies', () => {
      it('should return assemblies without work package', () => {
        const assemblies = [mockAssembly1, mockAssembly2, mockAssembly3];
        const result = AssemblySelectors.selectUnassignedAssemblies.projector(assemblies);
        expect(result).toHaveLength(2);
        expect(result).toContain(mockAssembly2);
        expect(result).toContain(mockAssembly3);
      });

      it('should return empty array when all assemblies are assigned', () => {
        const assemblies = [mockAssembly1];
        const result = AssemblySelectors.selectUnassignedAssemblies.projector(assemblies);
        expect(result).toEqual([]);
      });

      it('should return all assemblies when none are assigned', () => {
        const assemblies = [mockAssembly2, mockAssembly3];
        const result = AssemblySelectors.selectUnassignedAssemblies.projector(assemblies);
        expect(result).toHaveLength(2);
      });
    });

    describe('selectHasSelectedElements', () => {
      it('should return true when elements are selected', () => {
        const result = AssemblySelectors.selectHasSelectedElements.projector(['elem-1', 'elem-2']);
        expect(result).toBe(true);
      });

      it('should return false when no elements are selected', () => {
        const result = AssemblySelectors.selectHasSelectedElements.projector([]);
        expect(result).toBe(false);
      });
    });

    describe('selectSelectedElementCount', () => {
      it('should return count of selected elements', () => {
        const result = AssemblySelectors.selectSelectedElementCount.projector(['elem-1', 'elem-2', 'elem-3']);
        expect(result).toBe(3);
      });

      it('should return 0 when no elements selected', () => {
        const result = AssemblySelectors.selectSelectedElementCount.projector([]);
        expect(result).toBe(0);
      });
    });

    describe('selectAssemblyStatusCounts', () => {
      it('should count assemblies by status', () => {
        const assemblies = [mockAssembly1, mockAssembly2, mockAssembly3];
        const result = AssemblySelectors.selectAssemblyStatusCounts.projector(assemblies);

        expect(result[AssemblyStatusType.None]).toBe(1);
        expect(result[AssemblyStatusType.ReadyForFabrication]).toBe(1);
        expect(result[AssemblyStatusType.InFabrication]).toBe(1);
        expect(result[AssemblyStatusType.Fabricated]).toBe(0);
        expect(result[AssemblyStatusType.Shipped]).toBe(0);
        expect(result[AssemblyStatusType.Installed]).toBe(0);
        expect(result[AssemblyStatusType.Mixed]).toBe(0);
      });

      it('should initialize all statuses to 0 when no assemblies', () => {
        const result = AssemblySelectors.selectAssemblyStatusCounts.projector([]);

        expect(result[AssemblyStatusType.None]).toBe(0);
        expect(result[AssemblyStatusType.ReadyForFabrication]).toBe(0);
        expect(result[AssemblyStatusType.InFabrication]).toBe(0);
        expect(result[AssemblyStatusType.Fabricated]).toBe(0);
        expect(result[AssemblyStatusType.Shipped]).toBe(0);
        expect(result[AssemblyStatusType.Installed]).toBe(0);
        expect(result[AssemblyStatusType.Mixed]).toBe(0);
      });

      it('should handle assemblies without fabDataAssembly', () => {
        const assemblyWithoutFabData: IFabItem = {
          ...mockAssembly1,
          fabDataAssembly: undefined,
        };
        const result = AssemblySelectors.selectAssemblyStatusCounts.projector([assemblyWithoutFabData]);
        expect(result[AssemblyStatusType.None]).toBe(1);
      });
    });

    describe('selectUsedAssemblyColors', () => {
      it('should return array of used colors', () => {
        const assemblies = [mockAssembly1, mockAssembly2, mockAssembly3];
        const result = AssemblySelectors.selectUsedAssemblyColors.projector(assemblies);
        expect(result).toHaveLength(3);
        expect(result).toContain('#FF0000');
        expect(result).toContain('#00FF00');
        expect(result).toContain('#0000FF');
      });

      it('should filter out undefined colors', () => {
        const assemblyNoColor: IFabItem = {
          ...mockAssembly1,
          assemblyColor: undefined,
        };
        const assemblies = [assemblyNoColor, mockAssembly2];
        const result = AssemblySelectors.selectUsedAssemblyColors.projector(assemblies);
        expect(result).toHaveLength(1);
        expect(result).toContain('#00FF00');
      });

      it('should return empty array when no assemblies have colors', () => {
        const assemblyNoColor: IFabItem = {
          ...mockAssembly1,
          assemblyColor: undefined,
        };
        const result = AssemblySelectors.selectUsedAssemblyColors.projector([assemblyNoColor]);
        expect(result).toEqual([]);
      });
    });

    describe('selectCanCreateAssembly', () => {
      it('should return true when elements selected and not loading', () => {
        const result = AssemblySelectors.selectCanCreateAssembly.projector(['elem-1'], false);
        expect(result).toBe(true);
      });

      it('should return false when no elements selected', () => {
        const result = AssemblySelectors.selectCanCreateAssembly.projector([], false);
        expect(result).toBe(false);
      });

      it('should return false when loading', () => {
        const result = AssemblySelectors.selectCanCreateAssembly.projector(['elem-1'], true);
        expect(result).toBe(false);
      });

      it('should return false when no elements and loading', () => {
        const result = AssemblySelectors.selectCanCreateAssembly.projector([], true);
        expect(result).toBe(false);
      });
    });
  });

  // ============================================
  // QUERY OBJECT
  // ============================================

  describe('assemblyQuery', () => {
    it('should export all selectors in query object', () => {
      expect(AssemblySelectors.assemblyQuery).toBeDefined();
      expect(AssemblySelectors.assemblyQuery.selectAssemblyState).toBeDefined();
      expect(AssemblySelectors.assemblyQuery.selectModelItems).toBeDefined();
      expect(AssemblySelectors.assemblyQuery.selectAssemblyMap).toBeDefined();
      expect(AssemblySelectors.assemblyQuery.selectActiveAssembly).toBeDefined();
      expect(AssemblySelectors.assemblyQuery.selectAllAssemblies).toBeDefined();
      expect(AssemblySelectors.assemblyQuery.selectAssemblyCount).toBeDefined();
      expect(AssemblySelectors.assemblyQuery.selectCanCreateAssembly).toBeDefined();
    });

    it('should have all expected selector properties', () => {
      const expectedSelectors = [
        'selectAssemblyState',
        'selectModelItems',
        'selectAssemblyMap',
        'selectSelectedElementIds',
        'selectActiveAssemblyId',
        'selectActiveAssembly',
        'selectCurrentPreview',
        'selectSuggestions',
        'selectViewMode',
        'selectPanelType',
        'selectPendingAssemblyName',
        'selectHighlightedAssemblyId',
        'selectHighlightColor',
        'selectIsolatedAssemblyId',
        'selectLoading',
        'selectPreviewLoading',
        'selectSuggestionsLoading',
        'selectError',
        'selectAllAssemblies',
        'selectAssemblyCount',
        'selectAssembliesByDomain',
        'selectAssembliesByStatus',
        'selectWorkPackageLoading',
        'selectWorkPackageError',
        'selectWorkPackageMap',
        'selectAllWorkPackages',
        'selectAssembliesByWorkPackage',
        'selectUnassignedAssemblies',
        'selectHasSelectedElements',
        'selectSelectedElementCount',
        'selectAssemblyStatusCounts',
        'selectUsedAssemblyColors',
        'selectCanCreateAssembly',
      ];

      expectedSelectors.forEach((selectorName) => {
        expect(AssemblySelectors.assemblyQuery[selectorName]).toBeDefined();
      });
    });
  });
});
