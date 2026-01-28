/**
 * Assembly Reducer Unit Tests
 *
 * Comprehensive tests for assembly NgRx reducer state transitions.
 */

import { AssemblyStatusType, DomainType, IFabItem } from '../../models/assembly.model';
import * as AssemblyActions from './assembly.actions';
import { assemblyReducer, AssemblyState, initialAssemblyState } from './assembly.reducer';

describe('Assembly Reducer', () => {
  // ============================================
  // TEST DATA HELPERS
  // ============================================

  const createMockAssembly = (id: string, name: string, status?: AssemblyStatusType): IFabItem => ({
    id,
    name,
    fabItemType: 'assembly',
    domain: DomainType.Pipe,
    fabDataAssembly: {
      assemblyStatus: status || AssemblyStatusType.None,
      ready: true,
    },
  });

  const createMockFabItem = (id: string, name: string, children?: IFabItem[]): IFabItem => ({
    id,
    name,
    fabItemType: 'model',
    domain: DomainType.None,
    children,
  });

  // ============================================
  // INITIAL STATE TESTS
  // ============================================

  describe('Initial State', () => {
    it('should return the initial state when passed an undefined state', () => {
      const action = { type: 'UNKNOWN' } as any;
      const result = assemblyReducer(undefined, action);

      expect(result).toEqual(initialAssemblyState);
    });

    it('should have correct initial values', () => {
      expect(initialAssemblyState.modelItems).toEqual([]);
      expect(initialAssemblyState.assemblyMap).toEqual({});
      expect(initialAssemblyState.workPackageMap).toEqual({});
      expect(initialAssemblyState.selectedElementIds).toEqual([]);
      expect(initialAssemblyState.activeAssemblyId).toBeNull();
      expect(initialAssemblyState.currentPreview).toBeNull();
      expect(initialAssemblyState.suggestions).toEqual([]);
      expect(initialAssemblyState.viewMode).toBe('tree');
      expect(initialAssemblyState.panelType).toBe('none');
      expect(initialAssemblyState.pendingAssemblyName).toBe('');
      expect(initialAssemblyState.loading).toBe(false);
      expect(initialAssemblyState.error).toBeNull();
    });
  });

  // ============================================
  // LOAD ASSEMBLY DATA TESTS
  // ============================================

  describe('Load Assembly Data', () => {
    it('should set loading to true on loadAssemblyData', () => {
      const action = AssemblyActions.loadAssemblyData({ modelId: 'model-1' });
      const result = assemblyReducer(initialAssemblyState, action);

      expect(result.loading).toBe(true);
      expect(result.error).toBeNull();
    });

    it('should populate modelItems and assemblyMap on loadAssemblyDataSuccess', () => {
      const assembly1 = createMockAssembly('asm-1', 'Assembly 1');
      const assembly2 = createMockAssembly('asm-2', 'Assembly 2');
      const items = [createMockFabItem('model-1', 'Model', [assembly1, assembly2])];

      const action = AssemblyActions.loadAssemblyDataSuccess({
        modelId: 'model-1',
        items,
      });
      const result = assemblyReducer(initialAssemblyState, action);

      expect(result.loading).toBe(false);
      expect(result.error).toBeNull();
      expect(result.modelItems).toEqual(items);
      expect(result.assemblyMap).toEqual({
        'asm-1': assembly1,
        'asm-2': assembly2,
      });
    });

    it('should build nested assemblyMap correctly', () => {
      const nestedAssembly = createMockAssembly('asm-nested', 'Nested Assembly');
      const parentAssembly = createMockAssembly('asm-parent', 'Parent Assembly');
      parentAssembly.children = [nestedAssembly];
      const items = [createMockFabItem('model-1', 'Model', [parentAssembly])];

      const action = AssemblyActions.loadAssemblyDataSuccess({
        modelId: 'model-1',
        items,
      });
      const result = assemblyReducer(initialAssemblyState, action);

      expect(result.assemblyMap).toEqual({
        'asm-parent': parentAssembly,
        'asm-nested': nestedAssembly,
      });
    });

    it('should set error on loadAssemblyDataFailure', () => {
      const error = 'Failed to load assembly data';
      const action = AssemblyActions.loadAssemblyDataFailure({ error });
      const result = assemblyReducer(initialAssemblyState, action);

      expect(result.loading).toBe(false);
      expect(result.error).toBe(error);
    });
  });

  // ============================================
  // SELECTION TESTS
  // ============================================

  describe('Selection Management', () => {
    it('should set selected element IDs', () => {
      const elementIds = ['elem-1', 'elem-2', 'elem-3'];
      const action = AssemblyActions.setSelectedElements({ elementIds });
      const result = assemblyReducer(initialAssemblyState, action);

      expect(result.selectedElementIds).toEqual(elementIds);
    });

    it('should clear selected elements', () => {
      const state: AssemblyState = {
        ...initialAssemblyState,
        selectedElementIds: ['elem-1', 'elem-2'],
      };
      const action = AssemblyActions.clearSelectedElements();
      const result = assemblyReducer(state, action);

      expect(result.selectedElementIds).toEqual([]);
    });

    it('should set active assembly ID', () => {
      const assemblyId = 'asm-1';
      const action = AssemblyActions.setActiveAssembly({ assemblyId });
      const result = assemblyReducer(initialAssemblyState, action);

      expect(result.activeAssemblyId).toBe(assemblyId);
    });

    it('should allow setting active assembly to null', () => {
      const state: AssemblyState = {
        ...initialAssemblyState,
        activeAssemblyId: 'asm-1',
      };
      const action = AssemblyActions.setActiveAssembly({ assemblyId: null });
      const result = assemblyReducer(state, action);

      expect(result.activeAssemblyId).toBeNull();
    });
  });

  // ============================================
  // PREVIEW TESTS
  // ============================================

  describe('Assembly Preview', () => {
    it('should set previewLoading on generateAssemblyPreview', () => {
      const action = AssemblyActions.generateAssemblyPreview({
        elementIds: ['elem-1'],
        modelId: 'model-1',
        domain: DomainType.Pipe,
      });
      const result = assemblyReducer(initialAssemblyState, action);

      expect(result.previewLoading).toBe(true);
      expect(result.error).toBeNull();
    });

    it('should set preview on generateAssemblyPreviewSuccess', () => {
      const preview: any = {
        elementIds: ['elem-1', 'elem-2'],
        elementCount: 5,
        estimatedWeight: 100,
        dimensions: { min: { x: 0, y: 0, z: 0 }, max: { x: 10, y: 10, z: 10 } },
        suggestedName: 'Assembly 1',
        parts: [],
      };
      const action = AssemblyActions.generateAssemblyPreviewSuccess({ preview });
      const result = assemblyReducer(initialAssemblyState, action);

      expect(result.currentPreview).toEqual(preview);
      expect(result.previewLoading).toBe(false);
    });

    it('should set error on generateAssemblyPreviewFailure', () => {
      const error = 'Preview generation failed';
      const action = AssemblyActions.generateAssemblyPreviewFailure({ error });
      const result = assemblyReducer(initialAssemblyState, action);

      expect(result.previewLoading).toBe(false);
      expect(result.error).toBe(error);
    });

    it('should clear preview', () => {
      const state: AssemblyState = {
        ...initialAssemblyState,
        currentPreview: {
          elementIds: ['elem-1'],
          elementCount: 5,
          estimatedWeight: 100,
          dimensions: { min: { x: 0, y: 0, z: 0 }, max: { x: 10, y: 10, z: 10 } },
          suggestedName: 'Assembly 1',
          parts: [],
        },
      };
      const action = AssemblyActions.clearAssemblyPreview();
      const result = assemblyReducer(state, action);

      expect(result.currentPreview).toBeNull();
    });
  });

  // ============================================
  // CREATE ASSEMBLY TESTS
  // ============================================

  describe('Create Assembly', () => {
    it('should set loading on createAssembly', () => {
      const action = AssemblyActions.createAssembly({
        request: {} as any,
      });
      const result = assemblyReducer(initialAssemblyState, action);

      expect(result.loading).toBe(true);
      expect(result.error).toBeNull();
    });

    it('should add new assembly on createAssemblySuccess', () => {
      const newAssembly = createMockAssembly('asm-new', 'New Assembly');
      const action = AssemblyActions.createAssemblySuccess({
        result: {
          success: true,
          assemblyId: 'asm-new',
          assembly: newAssembly,
        },
      });
      const result = assemblyReducer(initialAssemblyState, action);

      expect(result.loading).toBe(false);
      expect(result.error).toBeNull();
      expect(result.assemblyMap['asm-new']).toEqual(newAssembly);
      expect(result.activeAssemblyId).toBe('asm-new');
      expect(result.selectedElementIds).toEqual([]);
      expect(result.currentPreview).toBeNull();
      expect(result.pendingAssemblyName).toBe('');
    });

    it('should handle createAssemblySuccess with no assembly', () => {
      const action = AssemblyActions.createAssemblySuccess({
        result: {
          success: false,
          assemblyId: undefined,
          assembly: undefined,
        },
      });
      const result = assemblyReducer(initialAssemblyState, action);

      expect(result.loading).toBe(false);
      expect(result.assemblyMap).toEqual({});
    });

    it('should set error on createAssemblyFailure', () => {
      const error = 'Failed to create assembly';
      const action = AssemblyActions.createAssemblyFailure({ error });
      const result = assemblyReducer(initialAssemblyState, action);

      expect(result.loading).toBe(false);
      expect(result.error).toBe(error);
    });
  });

  // ============================================
  // UPDATE ASSEMBLY TESTS
  // ============================================

  describe('Update Assembly', () => {
    it('should set loading on updateAssembly', () => {
      const action = AssemblyActions.updateAssembly({
        request: { assemblyId: 'asm-1' } as any,
      });
      const result = assemblyReducer(initialAssemblyState, action);

      expect(result.loading).toBe(true);
      expect(result.error).toBeNull();
    });

    it('should update assembly in hierarchy and map on updateAssemblySuccess', () => {
      const originalAssembly = createMockAssembly('asm-1', 'Original Name');
      const state: AssemblyState = {
        ...initialAssemblyState,
        modelItems: [originalAssembly],
        assemblyMap: { 'asm-1': originalAssembly },
      };

      const updatedAssembly = createMockAssembly('asm-1', 'Updated Name');
      const action = AssemblyActions.updateAssemblySuccess({ assembly: updatedAssembly });
      const result = assemblyReducer(state, action);

      expect(result.loading).toBe(false);
      expect(result.error).toBeNull();
      expect(result.assemblyMap['asm-1']).toEqual(updatedAssembly);
      expect(result.modelItems[0]).toEqual(updatedAssembly);
    });

    it('should update nested assembly correctly', () => {
      const nestedAssembly = createMockAssembly('asm-nested', 'Nested');
      const parentItem = createMockFabItem('parent', 'Parent', [nestedAssembly]);
      const state: AssemblyState = {
        ...initialAssemblyState,
        modelItems: [parentItem],
        assemblyMap: { 'asm-nested': nestedAssembly },
      };

      const updatedNested = createMockAssembly('asm-nested', 'Updated Nested');
      const action = AssemblyActions.updateAssemblySuccess({ assembly: updatedNested });
      const result = assemblyReducer(state, action);

      expect(result.assemblyMap['asm-nested']).toEqual(updatedNested);
      expect(result.modelItems[0].children![0]).toEqual(updatedNested);
    });

    it('should set error on updateAssemblyFailure', () => {
      const error = 'Update failed';
      const action = AssemblyActions.updateAssemblyFailure({ error });
      const result = assemblyReducer(initialAssemblyState, action);

      expect(result.loading).toBe(false);
      expect(result.error).toBe(error);
    });
  });

  // ============================================
  // UPDATE ASSEMBLY STATUS TESTS
  // ============================================

  describe('Update Assembly Status', () => {
    it('should update assembly status in hierarchy and map', () => {
      const assembly = createMockAssembly('asm-1', 'Assembly 1', AssemblyStatusType.None);
      const state: AssemblyState = {
        ...initialAssemblyState,
        modelItems: [assembly],
        assemblyMap: { 'asm-1': assembly },
      };

      const action = AssemblyActions.updateAssemblyStatusSuccess({
        assemblyId: 'asm-1',
        status: AssemblyStatusType.InFabrication,
      });
      const result = assemblyReducer(state, action);

      expect(result.assemblyMap['asm-1'].fabDataAssembly.assemblyStatus).toBe(AssemblyStatusType.InFabrication);
      expect(result.assemblyMap['asm-1'].fabDataAssembly.ready).toBe(true);
      expect(result.modelItems[0].fabDataAssembly.assemblyStatus).toBe(AssemblyStatusType.InFabrication);
    });
  });

  // ============================================
  // DELETE ASSEMBLY TESTS
  // ============================================

  describe('Delete Assembly', () => {
    it('should set loading on deleteAssembly', () => {
      const action = AssemblyActions.deleteAssembly({ assemblyId: 'asm-1' });
      const result = assemblyReducer(initialAssemblyState, action);

      expect(result.loading).toBe(true);
      expect(result.error).toBeNull();
    });

    it('should remove assembly from hierarchy and map on deleteAssemblySuccess', () => {
      const assembly1 = createMockAssembly('asm-1', 'Assembly 1');
      const assembly2 = createMockAssembly('asm-2', 'Assembly 2');
      const state: AssemblyState = {
        ...initialAssemblyState,
        modelItems: [assembly1, assembly2],
        assemblyMap: { 'asm-1': assembly1, 'asm-2': assembly2 },
        activeAssemblyId: 'asm-1',
      };

      const action = AssemblyActions.deleteAssemblySuccess({ assemblyId: 'asm-1' });
      const result = assemblyReducer(state, action);

      expect(result.loading).toBe(false);
      expect(result.error).toBeNull();
      expect(result.modelItems).toEqual([assembly2]);
      expect(result.assemblyMap).toEqual({ 'asm-2': assembly2 });
      expect(result.activeAssemblyId).toBeNull();
    });

    it('should remove nested assembly correctly', () => {
      const nestedAssembly = createMockAssembly('asm-nested', 'Nested');
      const parentItem = createMockFabItem('parent', 'Parent', [nestedAssembly]);
      const state: AssemblyState = {
        ...initialAssemblyState,
        modelItems: [parentItem],
        assemblyMap: { 'asm-nested': nestedAssembly },
      };

      const action = AssemblyActions.deleteAssemblySuccess({ assemblyId: 'asm-nested' });
      const result = assemblyReducer(state, action);

      expect(result.assemblyMap).toEqual({});
      expect(result.modelItems[0].children).toEqual([]);
    });

    it('should keep activeAssemblyId if deleting different assembly', () => {
      const assembly1 = createMockAssembly('asm-1', 'Assembly 1');
      const assembly2 = createMockAssembly('asm-2', 'Assembly 2');
      const state: AssemblyState = {
        ...initialAssemblyState,
        modelItems: [assembly1, assembly2],
        assemblyMap: { 'asm-1': assembly1, 'asm-2': assembly2 },
        activeAssemblyId: 'asm-2',
      };

      const action = AssemblyActions.deleteAssemblySuccess({ assemblyId: 'asm-1' });
      const result = assemblyReducer(state, action);

      expect(result.activeAssemblyId).toBe('asm-2');
    });

    it('should set error on deleteAssemblyFailure', () => {
      const error = 'Delete failed';
      const action = AssemblyActions.deleteAssemblyFailure({ error });
      const result = assemblyReducer(initialAssemblyState, action);

      expect(result.loading).toBe(false);
      expect(result.error).toBe(error);
    });
  });

  // ============================================
  // SUGGESTIONS TESTS
  // ============================================

  describe('Suggestions', () => {
    it('should set suggestionsLoading on getSuggestedAssemblies', () => {
      const action = AssemblyActions.getSuggestedAssemblies({
        modelId: 'model-1',
        domain: DomainType.Pipe,
      });
      const result = assemblyReducer(initialAssemblyState, action);

      expect(result.suggestionsLoading).toBe(true);
      expect(result.error).toBeNull();
    });

    it('should set suggestions on getSuggestedAssembliesSuccess', () => {
      const suggestions: any[] = [
        {
          elementIds: ['elem-1', 'elem-2'],
          confidence: 85,
          reason: 'Similar parts',
          preview: {
            elementIds: ['elem-1', 'elem-2'],
            elementCount: 2,
            estimatedWeight: 50,
            dimensions: { min: { x: 0, y: 0, z: 0 }, max: { x: 5, y: 5, z: 5 } },
            suggestedName: 'Suggested Assembly 1',
            parts: [],
          },
        },
      ];
      const action = AssemblyActions.getSuggestedAssembliesSuccess({ suggestions });
      const result = assemblyReducer(initialAssemblyState, action);

      expect(result.suggestions).toEqual(suggestions);
      expect(result.suggestionsLoading).toBe(false);
    });

    it('should set error on getSuggestedAssembliesFailure', () => {
      const error = 'Suggestions failed';
      const action = AssemblyActions.getSuggestedAssembliesFailure({ error });
      const result = assemblyReducer(initialAssemblyState, action);

      expect(result.suggestionsLoading).toBe(false);
      expect(result.error).toBe(error);
    });

    it('should clear suggestions', () => {
      const state: AssemblyState = {
        ...initialAssemblyState,
        suggestions: [
          {
            elementIds: ['elem-1'],
            confidence: 85,
            reason: 'Test',
            preview: {
              elementIds: ['elem-1'],
              elementCount: 1,
              estimatedWeight: 50,
              dimensions: { min: { x: 0, y: 0, z: 0 }, max: { x: 5, y: 5, z: 5 } },
              suggestedName: 'Test',
              parts: [],
            },
          },
        ],
      };
      const action = AssemblyActions.clearSuggestedAssemblies();
      const result = assemblyReducer(state, action);

      expect(result.suggestions).toEqual([]);
    });
  });

  // ============================================
  // VISUALIZATION TESTS
  // ============================================

  describe('Visualization', () => {
    it('should highlight assembly with color', () => {
      const action = AssemblyActions.highlightAssembly({
        assemblyId: 'asm-1',
        color: '#FF0000',
      });
      const result = assemblyReducer(initialAssemblyState, action);

      expect(result.highlightedAssemblyId).toBe('asm-1');
      expect(result.highlightColor).toBe('#FF0000');
    });

    it('should highlight assembly without color', () => {
      const action = AssemblyActions.highlightAssembly({
        assemblyId: 'asm-1',
        color: null,
      });
      const result = assemblyReducer(initialAssemblyState, action);

      expect(result.highlightedAssemblyId).toBe('asm-1');
      expect(result.highlightColor).toBeNull();
    });

    it('should clear highlight', () => {
      const state: AssemblyState = {
        ...initialAssemblyState,
        highlightedAssemblyId: 'asm-1',
        highlightColor: '#FF0000',
      };
      const action = AssemblyActions.clearHighlight();
      const result = assemblyReducer(state, action);

      expect(result.highlightedAssemblyId).toBeNull();
      expect(result.highlightColor).toBeNull();
    });

    it('should isolate assembly', () => {
      const action = AssemblyActions.isolateAssembly({ assemblyId: 'asm-1' });
      const result = assemblyReducer(initialAssemblyState, action);

      expect(result.isolatedAssemblyId).toBe('asm-1');
    });

    it('should show all assemblies', () => {
      const state: AssemblyState = {
        ...initialAssemblyState,
        isolatedAssemblyId: 'asm-1',
      };
      const action = AssemblyActions.showAllAssemblies();
      const result = assemblyReducer(state, action);

      expect(result.isolatedAssemblyId).toBeNull();
    });
  });

  // ============================================
  // VIEW MODE & PANEL TESTS
  // ============================================

  describe('View Mode and Panel', () => {
    it('should set view mode to tree', () => {
      const action = AssemblyActions.setAssemblyViewMode({ mode: 'tree' });
      const result = assemblyReducer(initialAssemblyState, action);

      expect(result.viewMode).toBe('tree');
    });

    it('should set view mode to workPackage', () => {
      const action = AssemblyActions.setAssemblyViewMode({ mode: 'workPackage' });
      const result = assemblyReducer(initialAssemblyState, action);

      expect(result.viewMode).toBe('workPackage');
    });

    it('should set panel type to create', () => {
      const action = AssemblyActions.setAssemblyPanelType({ panelType: 'create' });
      const result = assemblyReducer(initialAssemblyState, action);

      expect(result.panelType).toBe('create');
    });

    it('should set panel type to edit', () => {
      const action = AssemblyActions.setAssemblyPanelType({ panelType: 'edit' });
      const result = assemblyReducer(initialAssemblyState, action);

      expect(result.panelType).toBe('edit');
    });

    it('should set panel type to none', () => {
      const state: AssemblyState = {
        ...initialAssemblyState,
        panelType: 'create',
      };
      const action = AssemblyActions.setAssemblyPanelType({ panelType: 'none' });
      const result = assemblyReducer(state, action);

      expect(result.panelType).toBe('none');
    });
  });

  // ============================================
  // NAMING TESTS
  // ============================================

  describe('Naming', () => {
    it('should set assembly name', () => {
      const name = 'My Assembly';
      const action = AssemblyActions.setAssemblyName({ name });
      const result = assemblyReducer(initialAssemblyState, action);

      expect(result.pendingAssemblyName).toBe(name);
    });

    it('should set generated assembly name', () => {
      const name = 'Generated Assembly';
      const action = AssemblyActions.generateAssemblyNameSuccess({ name });
      const result = assemblyReducer(initialAssemblyState, action);

      expect(result.pendingAssemblyName).toBe(name);
    });

    it('should update pending name when user sets it', () => {
      const state: AssemblyState = {
        ...initialAssemblyState,
        pendingAssemblyName: 'Old Name',
      };
      const action = AssemblyActions.setAssemblyName({ name: 'New Name' });
      const result = assemblyReducer(state, action);

      expect(result.pendingAssemblyName).toBe('New Name');
    });
  });

  // ============================================
  // WORK PACKAGE TESTS
  // ============================================

  describe('Work Package Assignment', () => {
    it('should assign work package to assembly', () => {
      const assembly = createMockAssembly('asm-1', 'Assembly 1');
      const state: AssemblyState = {
        ...initialAssemblyState,
        modelItems: [assembly],
        assemblyMap: { 'asm-1': assembly },
      };

      const action = AssemblyActions.assignAssemblyToWorkPackageSuccess({
        assemblyId: 'asm-1',
        workPackageId: 'wp-1',
      });
      const result = assemblyReducer(state, action);

      expect(result.assemblyMap['asm-1'].workPackageId).toBe('wp-1');
      expect(result.modelItems[0].workPackageId).toBe('wp-1');
    });

    it('should assign work package to nested assembly', () => {
      const nestedAssembly = createMockAssembly('asm-nested', 'Nested');
      const parentItem = createMockFabItem('parent', 'Parent', [nestedAssembly]);
      const state: AssemblyState = {
        ...initialAssemblyState,
        modelItems: [parentItem],
        assemblyMap: { 'asm-nested': nestedAssembly },
      };

      const action = AssemblyActions.assignAssemblyToWorkPackageSuccess({
        assemblyId: 'asm-nested',
        workPackageId: 'wp-1',
      });
      const result = assemblyReducer(state, action);

      expect(result.assemblyMap['asm-nested'].workPackageId).toBe('wp-1');
      expect(result.modelItems[0].children![0].workPackageId).toBe('wp-1');
    });
  });
});
