/**
 * Assembly Facade Unit Tests
 *
 * Tests for AssemblyFacade service that provides a clean API
 * for components to interact with assembly state.
 */

import { TestBed } from '@angular/core/testing';
import { provideMockActions } from '@ngrx/effects/testing';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { ReplaySubject } from 'rxjs';
import {
  AssemblyCreateRequest,
  AssemblyPreview,
  AssemblyStatusType,
  AssemblySuggestion,
  AssemblyUpdateRequest,
  DomainType,
  IFabItem,
} from '../../models/assembly.model';
import * as AssemblyActions from './assembly.actions';
import { AssemblyFacade } from './assembly.facade';
import { assemblyQuery } from './assembly.selectors';

describe('AssemblyFacade', () => {
  let facade: AssemblyFacade;
  let store: MockStore;
  let actions$: ReplaySubject<any>;

  const mockAssemblies: IFabItem[] = [
    {
      fabItemType: 'assembly',
      id: 'asm-1',
      name: 'Assembly 1',
      assemblyColor: '#FF0000',
      itemIds: ['elem-1', 'elem-2'],
      fabDataAssembly: {
        ready: true,
        assemblyStatus: AssemblyStatusType.None,
      },
    } as IFabItem,
    {
      fabItemType: 'assembly',
      id: 'asm-2',
      name: 'Assembly 2',
      assemblyColor: '#00FF00',
      itemIds: ['elem-3', 'elem-4'],
      fabDataAssembly: {
        ready: true,
        assemblyStatus: AssemblyStatusType.ReadyForFabrication,
      },
    } as IFabItem,
  ];

  const mockWorkPackages: IFabItem[] = [
    {
      fabItemType: 'wp',
      id: 'wp-1',
      name: 'Work Package 1',
    } as IFabItem,
    {
      fabItemType: 'wp',
      id: 'wp-2',
      name: 'Work Package 2',
    } as IFabItem,
  ];

  const mockModelItems: IFabItem[] = [
    {
      fabItemType: 'lc',
      id: 'elem-1',
      name: 'Element 1',
    } as IFabItem,
    {
      fabItemType: 'lc',
      id: 'elem-2',
      name: 'Element 2',
    } as IFabItem,
  ];

  const mockPreview: AssemblyPreview = {
    elementIds: ['elem-1', 'elem-2'],
    elementCount: 2,
    estimatedWeight: 1000,
    dimensions: { min: { x: 0, y: 0, z: 0 }, max: { x: 50, y: 50, z: 50 } },
    suggestedName: 'Preview Assembly',
    parts: [],
  };

  const mockSuggestions: AssemblySuggestion[] = [
    {
      elementIds: ['elem-1', 'elem-2'],
      confidence: 90,
      reason: 'Similar parts detected',
      preview: {
        elementIds: ['elem-1', 'elem-2'],
        elementCount: 2,
        estimatedWeight: 500,
        dimensions: { min: { x: 0, y: 0, z: 0 }, max: { x: 25, y: 25, z: 25 } },
        suggestedName: 'Suggested Assembly 1',
        parts: [],
      },
    },
    {
      elementIds: ['elem-3', 'elem-4'],
      confidence: 80,
      reason: 'Connected elements',
      preview: {
        elementIds: ['elem-3', 'elem-4'],
        elementCount: 2,
        estimatedWeight: 600,
        dimensions: { min: { x: 0, y: 0, z: 0 }, max: { x: 30, y: 30, z: 30 } },
        suggestedName: 'Suggested Assembly 2',
        parts: [],
      },
    },
  ];

  const initialState = {
    modelItems: [],
    assemblyMap: {},
    workPackageMap: {},
    selectedElementIds: [],
    activeAssemblyId: null,
    currentPreview: null,
    suggestions: [],
    viewMode: 'tree' as AssemblyActions.AssemblyViewMode,
    panelType: 'none' as AssemblyActions.AssemblyPanelType,
    pendingAssemblyName: '',
    highlightedAssemblyId: null,
    highlightColor: null,
    isolatedAssemblyId: null,
    loading: false,
    workPackageLoading: false,
    previewLoading: false,
    suggestionsLoading: false,
    error: null,
    workPackageError: null,
  };

  beforeEach(() => {
    actions$ = new ReplaySubject<any>(1);

    TestBed.configureTestingModule({
      providers: [AssemblyFacade, provideMockStore({ initialState }), provideMockActions(() => actions$)],
    });

    facade = TestBed.inject(AssemblyFacade);
    store = TestBed.inject(MockStore);

    jest.spyOn(store, 'dispatch');
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('Facade Initialization', () => {
    it('should create', () => {
      expect(facade).toBeTruthy();
    });

    it('should initialize observables for data', () => {
      expect(facade.modelItems$).toBeDefined();
      expect(facade.allAssemblies$).toBeDefined();
      expect(facade.activeAssembly$).toBeDefined();
      expect(facade.assemblyCount$).toBeDefined();
      expect(facade.allWorkPackages$).toBeDefined();
      expect(facade.workPackageLoading$).toBeDefined();
      expect(facade.workPackageError$).toBeDefined();
    });

    it('should initialize observables for selection', () => {
      expect(facade.selectedElementIds$).toBeDefined();
      expect(facade.hasSelectedElements$).toBeDefined();
      expect(facade.selectedElementCount$).toBeDefined();
    });

    it('should initialize observables for preview', () => {
      expect(facade.currentPreview$).toBeDefined();
      expect(facade.previewLoading$).toBeDefined();
    });

    it('should initialize observables for suggestions', () => {
      expect(facade.suggestions$).toBeDefined();
      expect(facade.suggestionsLoading$).toBeDefined();
    });

    it('should initialize observables for UI state', () => {
      expect(facade.viewMode$).toBeDefined();
      expect(facade.panelType$).toBeDefined();
      expect(facade.pendingAssemblyName$).toBeDefined();
    });

    it('should initialize observables for visualization', () => {
      expect(facade.highlightedAssemblyId$).toBeDefined();
      expect(facade.highlightColor$).toBeDefined();
      expect(facade.isolatedAssemblyId$).toBeDefined();
    });

    it('should initialize observables for loading & errors', () => {
      expect(facade.loading$).toBeDefined();
      expect(facade.error$).toBeDefined();
    });

    it('should initialize derived observables', () => {
      expect(facade.canCreateAssembly$).toBeDefined();
      expect(facade.assemblyStatusCounts$).toBeDefined();
      expect(facade.usedAssemblyColors$).toBeDefined();
    });

    it('should initialize action observables', () => {
      expect(facade.createAssemblySuccess$).toBeDefined();
      expect(facade.createAssemblyFailure$).toBeDefined();
      expect(facade.deleteAssemblySuccess$).toBeDefined();
    });

    it('should initialize local signals with default values', () => {
      expect(facade.isCreatingMode()).toBe(false);
      expect(facade.isEditingMode()).toBe(false);
      expect(facade.showDimensions()).toBe(true);
      expect(facade.showPieceNumbers()).toBe(true);
    });
  });

  describe('Selectors', () => {
    it('should select modelItems from state', (done) => {
      store.overrideSelector(assemblyQuery.selectModelItems, mockModelItems);
      store.refreshState();

      facade.modelItems$.subscribe((items) => {
        expect(items).toEqual(mockModelItems);
        expect(items.length).toBe(2);
        done();
      });
    });

    it('should select allAssemblies from state', (done) => {
      store.overrideSelector(assemblyQuery.selectAllAssemblies, mockAssemblies);
      store.refreshState();

      facade.allAssemblies$.subscribe((assemblies) => {
        expect(assemblies).toEqual(mockAssemblies);
        expect(assemblies.length).toBe(2);
        done();
      });
    });

    it('should select allWorkPackages from state', (done) => {
      store.overrideSelector(assemblyQuery.selectAllWorkPackages, mockWorkPackages);
      store.refreshState();

      facade.allWorkPackages$.subscribe((workPackages) => {
        expect(workPackages).toEqual(mockWorkPackages);
        expect(workPackages.length).toBe(2);
        done();
      });
    });

    it('should select activeAssembly from state', (done) => {
      store.overrideSelector(assemblyQuery.selectActiveAssembly, mockAssemblies[0]);
      store.refreshState();

      facade.activeAssembly$.subscribe((assembly) => {
        expect(assembly).toEqual(mockAssemblies[0]);
        done();
      });
    });

    it('should select selectedElementIds from state', (done) => {
      const selectedIds = ['elem-1', 'elem-2'];
      store.overrideSelector(assemblyQuery.selectSelectedElementIds, selectedIds);
      store.refreshState();

      facade.selectedElementIds$.subscribe((ids) => {
        expect(ids).toEqual(selectedIds);
        done();
      });
    });

    it('should select currentPreview from state', (done) => {
      store.overrideSelector(assemblyQuery.selectCurrentPreview, mockPreview);
      store.refreshState();

      facade.currentPreview$.subscribe((preview) => {
        expect(preview).toEqual(mockPreview);
        done();
      });
    });

    it('should select suggestions from state', (done) => {
      store.overrideSelector(assemblyQuery.selectSuggestions, mockSuggestions);
      store.refreshState();

      facade.suggestions$.subscribe((suggestions) => {
        expect(suggestions).toEqual(mockSuggestions);
        expect(suggestions.length).toBe(2);
        done();
      });
    });

    it('should select loading state', (done) => {
      store.overrideSelector(assemblyQuery.selectLoading, true);
      store.refreshState();

      facade.loading$.subscribe((loading) => {
        expect(loading).toBe(true);
        done();
      });
    });

    it('should select error from state', (done) => {
      const error = 'Test error message';
      store.overrideSelector(assemblyQuery.selectError, error);
      store.refreshState();

      facade.error$.subscribe((err) => {
        expect(err).toEqual(error);
        done();
      });
    });
  });

  describe('Data Loading Methods', () => {
    it('should dispatch loadAssemblyData and loadWorkPackageData actions', () => {
      const modelId = 'model-123';

      facade.loadAssemblyData(modelId);

      expect(store.dispatch).toHaveBeenCalledTimes(2);
      expect(store.dispatch).toHaveBeenCalledWith(AssemblyActions.loadAssemblyData({ modelId }));
      expect(store.dispatch).toHaveBeenCalledWith(AssemblyActions.loadWorkPackageData({ modelId }));
    });

    it('should dispatch loadWorkPackageData action', () => {
      const modelId = 'model-123';

      facade.loadWorkPackageData(modelId);

      expect(store.dispatch).toHaveBeenCalledWith(AssemblyActions.loadWorkPackageData({ modelId }));
    });
  });

  describe('Selection Methods', () => {
    it('should dispatch setSelectedElements action', () => {
      const elementIds = ['elem-1', 'elem-2', 'elem-3'];

      facade.setSelectedElements(elementIds);

      expect(store.dispatch).toHaveBeenCalledWith(AssemblyActions.setSelectedElements({ elementIds }));
    });

    it('should dispatch clearSelectedElements action', () => {
      facade.clearSelectedElements();

      expect(store.dispatch).toHaveBeenCalledWith(AssemblyActions.clearSelectedElements());
    });

    it('should dispatch setActiveAssembly action with assemblyId', () => {
      const assemblyId = 'asm-123';

      facade.setActiveAssembly(assemblyId);

      expect(store.dispatch).toHaveBeenCalledWith(AssemblyActions.setActiveAssembly({ assemblyId }));
    });

    it('should dispatch setActiveAssembly action with null', () => {
      facade.setActiveAssembly(null);

      expect(store.dispatch).toHaveBeenCalledWith(AssemblyActions.setActiveAssembly({ assemblyId: null }));
    });
  });

  describe('Preview Methods', () => {
    it('should dispatch generateAssemblyPreview action', () => {
      const elementIds = ['elem-1', 'elem-2'];
      const modelId = 'model-123';
      const domain: DomainType = DomainType.Duct;

      facade.generateAssemblyPreview(elementIds, modelId, domain);

      expect(store.dispatch).toHaveBeenCalledWith(
        AssemblyActions.generateAssemblyPreview({ elementIds, modelId, domain })
      );
    });

    it('should dispatch clearAssemblyPreview action', () => {
      facade.clearAssemblyPreview();

      expect(store.dispatch).toHaveBeenCalledWith(AssemblyActions.clearAssemblyPreview());
    });
  });

  describe('Assembly CRUD Methods', () => {
    it('should dispatch createAssembly action', () => {
      const request: AssemblyCreateRequest = {
        name: 'New Assembly',
        elementIds: ['elem-1', 'elem-2'],
        modelId: 'model-123',
        domain: DomainType.Pipe,
        color: '#FF0000',
      };

      facade.createAssembly(request);

      expect(store.dispatch).toHaveBeenCalledWith(AssemblyActions.createAssembly({ request }));
    });

    it('should dispatch updateAssembly action', () => {
      const request: AssemblyUpdateRequest = {
        assemblyId: 'asm-123',
        name: 'Updated Assembly',
        color: '#00FF00',
      } as AssemblyUpdateRequest;

      facade.updateAssembly(request);

      expect(store.dispatch).toHaveBeenCalledWith(AssemblyActions.updateAssembly({ request }));
    });

    it('should dispatch updateAssemblyStatus action', () => {
      const assemblyId = 'asm-123';
      const status = AssemblyStatusType.Fabricated;

      facade.updateAssemblyStatus(assemblyId, status);

      expect(store.dispatch).toHaveBeenCalledWith(AssemblyActions.updateAssemblyStatus({ assemblyId, status }));
    });

    it('should dispatch deleteAssembly action', () => {
      const assemblyId = 'asm-123';

      facade.deleteAssembly(assemblyId);

      expect(store.dispatch).toHaveBeenCalledWith(AssemblyActions.deleteAssembly({ assemblyId }));
    });
  });

  describe('Suggestions Methods', () => {
    it('should dispatch getSuggestedAssemblies action', () => {
      const modelId = 'model-123';
      const domain: DomainType = DomainType.Electrical;

      facade.getSuggestedAssemblies(modelId, domain);

      expect(store.dispatch).toHaveBeenCalledWith(AssemblyActions.getSuggestedAssemblies({ modelId, domain }));
    });

    it('should dispatch clearSuggestedAssemblies action', () => {
      facade.clearSuggestedAssemblies();

      expect(store.dispatch).toHaveBeenCalledWith(AssemblyActions.clearSuggestedAssemblies());
    });
  });

  describe('Visualization Methods', () => {
    it('should dispatch highlightAssembly action with color', () => {
      const assemblyId = 'asm-123';
      const color = '#FF0000';

      facade.highlightAssembly(assemblyId, color);

      expect(store.dispatch).toHaveBeenCalledWith(AssemblyActions.highlightAssembly({ assemblyId, color }));
    });

    it('should dispatch highlightAssembly action without color', () => {
      const assemblyId = 'asm-123';

      facade.highlightAssembly(assemblyId);

      expect(store.dispatch).toHaveBeenCalledWith(AssemblyActions.highlightAssembly({ assemblyId, color: undefined }));
    });

    it('should dispatch clearHighlight action', () => {
      facade.clearHighlight();

      expect(store.dispatch).toHaveBeenCalledWith(AssemblyActions.clearHighlight());
    });

    it('should dispatch isolateAssembly action', () => {
      const assemblyId = 'asm-123';

      facade.isolateAssembly(assemblyId);

      expect(store.dispatch).toHaveBeenCalledWith(AssemblyActions.isolateAssembly({ assemblyId }));
    });

    it('should dispatch showAllAssemblies action', () => {
      facade.showAllAssemblies();

      expect(store.dispatch).toHaveBeenCalledWith(AssemblyActions.showAllAssemblies());
    });
  });

  describe('UI State Methods', () => {
    it('should dispatch setAssemblyViewMode action', () => {
      const mode: AssemblyActions.AssemblyViewMode = 'tree';

      facade.setViewMode(mode);

      expect(store.dispatch).toHaveBeenCalledWith(AssemblyActions.setAssemblyViewMode({ mode }));
    });

    it('should dispatch setAssemblyPanelType action', () => {
      const panelType: AssemblyActions.AssemblyPanelType = 'create';

      facade.setPanelType(panelType);

      expect(store.dispatch).toHaveBeenCalledWith(AssemblyActions.setAssemblyPanelType({ panelType }));
    });

    it('should dispatch setAssemblyName action', () => {
      const name = 'Test Assembly Name';

      facade.setAssemblyName(name);

      expect(store.dispatch).toHaveBeenCalledWith(AssemblyActions.setAssemblyName({ name }));
    });

    it('should dispatch generateAssemblyName action', () => {
      const modelId = 'model-123';
      const domain: DomainType = DomainType.Duct;
      const path = ['Floor 1', 'Zone A'];

      facade.generateAssemblyName(modelId, domain, path);

      expect(store.dispatch).toHaveBeenCalledWith(AssemblyActions.generateAssemblyName({ modelId, domain, path }));
    });
  });

  describe('Work Package Methods', () => {
    it('should dispatch assignAssemblyToWorkPackage action', () => {
      const assemblyId = 'asm-123';
      const workPackageId = 'wp-456';

      facade.assignAssemblyToWorkPackage(assemblyId, workPackageId);

      expect(store.dispatch).toHaveBeenCalledWith(
        AssemblyActions.assignAssemblyToWorkPackage({ assemblyId, workPackageId })
      );
    });

    it('should dispatch removeAssemblyFromWorkPackage action', () => {
      const assemblyId = 'asm-123';

      facade.removeAssemblyFromWorkPackage(assemblyId);

      expect(store.dispatch).toHaveBeenCalledWith(AssemblyActions.removeAssemblyFromWorkPackage({ assemblyId }));
    });
  });

  describe('Local Signal Setters', () => {
    it('should set creating mode to true and editing mode to false', () => {
      facade.setEditingMode(true); // Set editing first
      expect(facade.isEditingMode()).toBe(true);

      facade.setCreatingMode(true);

      expect(facade.isCreatingMode()).toBe(true);
      expect(facade.isEditingMode()).toBe(false);
    });

    it('should set creating mode to false', () => {
      facade.setCreatingMode(true);
      expect(facade.isCreatingMode()).toBe(true);

      facade.setCreatingMode(false);

      expect(facade.isCreatingMode()).toBe(false);
    });

    it('should set editing mode to true and creating mode to false', () => {
      facade.setCreatingMode(true); // Set creating first
      expect(facade.isCreatingMode()).toBe(true);

      facade.setEditingMode(true);

      expect(facade.isEditingMode()).toBe(true);
      expect(facade.isCreatingMode()).toBe(false);
    });

    it('should set editing mode to false', () => {
      facade.setEditingMode(true);
      expect(facade.isEditingMode()).toBe(true);

      facade.setEditingMode(false);

      expect(facade.isEditingMode()).toBe(false);
    });

    it('should set showDimensions signal', () => {
      expect(facade.showDimensions()).toBe(true);

      facade.setShowDimensions(false);
      expect(facade.showDimensions()).toBe(false);

      facade.setShowDimensions(true);
      expect(facade.showDimensions()).toBe(true);
    });

    it('should set showPieceNumbers signal', () => {
      expect(facade.showPieceNumbers()).toBe(true);

      facade.setShowPieceNumbers(false);
      expect(facade.showPieceNumbers()).toBe(false);

      facade.setShowPieceNumbers(true);
      expect(facade.showPieceNumbers()).toBe(true);
    });
  });

  describe('Convenience Methods', () => {
    describe('startAssemblyCreation', () => {
      it('should set creating mode and panel type to create', () => {
        facade.startAssemblyCreation();

        expect(facade.isCreatingMode()).toBe(true);
        expect(store.dispatch).toHaveBeenCalledWith(AssemblyActions.setAssemblyPanelType({ panelType: 'create' }));
      });
    });

    describe('cancelAssemblyCreation', () => {
      it('should clear creating mode, selection, preview, and panel', () => {
        facade.setCreatingMode(true);

        facade.cancelAssemblyCreation();

        expect(facade.isCreatingMode()).toBe(false);
        expect(store.dispatch).toHaveBeenCalledWith(AssemblyActions.clearSelectedElements());
        expect(store.dispatch).toHaveBeenCalledWith(AssemblyActions.clearAssemblyPreview());
        expect(store.dispatch).toHaveBeenCalledWith(AssemblyActions.setAssemblyPanelType({ panelType: 'none' }));
      });
    });

    describe('startAssemblyEdit', () => {
      it('should set active assembly, editing mode, and panel type to edit', () => {
        const assemblyId = 'asm-123';

        facade.startAssemblyEdit(assemblyId);

        expect(facade.isEditingMode()).toBe(true);
        expect(store.dispatch).toHaveBeenCalledWith(AssemblyActions.setActiveAssembly({ assemblyId }));
        expect(store.dispatch).toHaveBeenCalledWith(AssemblyActions.setAssemblyPanelType({ panelType: 'edit' }));
      });
    });

    describe('cancelAssemblyEdit', () => {
      it('should clear editing mode, active assembly, and panel', () => {
        facade.setEditingMode(true);

        facade.cancelAssemblyEdit();

        expect(facade.isEditingMode()).toBe(false);
        expect(store.dispatch).toHaveBeenCalledWith(AssemblyActions.setActiveAssembly({ assemblyId: null }));
        expect(store.dispatch).toHaveBeenCalledWith(AssemblyActions.setAssemblyPanelType({ panelType: 'none' }));
      });
    });

    describe('openAssemblyDetails', () => {
      it('should set active assembly and panel type to details', () => {
        const assemblyId = 'asm-123';

        facade.openAssemblyDetails(assemblyId);

        expect(store.dispatch).toHaveBeenCalledWith(AssemblyActions.setActiveAssembly({ assemblyId }));
        expect(store.dispatch).toHaveBeenCalledWith(AssemblyActions.setAssemblyPanelType({ panelType: 'details' }));
      });
    });

    describe('closePanel', () => {
      it('should close panel and clear creating/editing modes', () => {
        facade.setCreatingMode(true);
        facade.setEditingMode(true);

        facade.closePanel();

        expect(facade.isCreatingMode()).toBe(false);
        expect(facade.isEditingMode()).toBe(false);
        expect(store.dispatch).toHaveBeenCalledWith(AssemblyActions.setAssemblyPanelType({ panelType: 'none' }));
      });
    });
  });

  describe('Action Streams', () => {
    it('should emit createAssemblySuccess$ when action is dispatched', (done) => {
      const successAction = AssemblyActions.createAssemblySuccess({
        result: { success: true, assemblyId: 'asm-new' },
      });

      facade.createAssemblySuccess$.subscribe((action) => {
        expect(action.result.assemblyId).toBe('asm-new');
        done();
      });

      actions$.next(successAction);
    });

    it('should emit createAssemblyFailure$ when action is dispatched', (done) => {
      const failureAction = AssemblyActions.createAssemblyFailure({
        error: 'Creation failed',
      });

      facade.createAssemblyFailure$.subscribe((action) => {
        expect(action.error).toBe('Creation failed');
        done();
      });

      actions$.next(failureAction);
    });

    it('should emit deleteAssemblySuccess$ when action is dispatched', (done) => {
      const successAction = AssemblyActions.deleteAssemblySuccess({
        assemblyId: 'asm-deleted',
      });

      facade.deleteAssemblySuccess$.subscribe((action) => {
        expect(action.assemblyId).toBe('asm-deleted');
        done();
      });

      actions$.next(successAction);
    });
  });

  describe('Integration Tests', () => {
    it('should handle complete assembly creation workflow', () => {
      const elementIds = ['elem-1', 'elem-2'];
      const modelId = 'model-123';
      const domain: DomainType = DomainType.Pipe;

      // Start creation
      facade.startAssemblyCreation();
      expect(facade.isCreatingMode()).toBe(true);

      // Select elements
      facade.setSelectedElements(elementIds);
      expect(store.dispatch).toHaveBeenCalledWith(AssemblyActions.setSelectedElements({ elementIds }));

      // Generate preview
      facade.generateAssemblyPreview(elementIds, modelId, domain);
      expect(store.dispatch).toHaveBeenCalledWith(
        AssemblyActions.generateAssemblyPreview({ elementIds, modelId, domain })
      );

      // Create assembly
      const request: AssemblyCreateRequest = {
        name: 'New Assembly',
        elementIds,
        modelId,
        domain,
        color: '#FF0000',
      };
      facade.createAssembly(request);
      expect(store.dispatch).toHaveBeenCalledWith(AssemblyActions.createAssembly({ request }));

      // Cancel creation
      facade.cancelAssemblyCreation();
      expect(facade.isCreatingMode()).toBe(false);
    });

    it('should handle complete assembly edit workflow', () => {
      const assemblyId = 'asm-123';

      // Start edit
      facade.startAssemblyEdit(assemblyId);
      expect(facade.isEditingMode()).toBe(true);
      expect(store.dispatch).toHaveBeenCalledWith(AssemblyActions.setActiveAssembly({ assemblyId }));

      // Update assembly
      const request: AssemblyUpdateRequest = {
        assemblyId,
        name: 'Updated Assembly',
      } as AssemblyUpdateRequest;
      facade.updateAssembly(request);
      expect(store.dispatch).toHaveBeenCalledWith(AssemblyActions.updateAssembly({ request }));

      // Cancel edit
      facade.cancelAssemblyEdit();
      expect(facade.isEditingMode()).toBe(false);
    });

    it('should maintain signal state when switching between modes', () => {
      // Start in creating mode
      facade.setCreatingMode(true);
      expect(facade.isCreatingMode()).toBe(true);
      expect(facade.isEditingMode()).toBe(false);

      // Switch to editing mode
      facade.setEditingMode(true);
      expect(facade.isCreatingMode()).toBe(false);
      expect(facade.isEditingMode()).toBe(true);

      // Close all modes
      facade.closePanel();
      expect(facade.isCreatingMode()).toBe(false);
      expect(facade.isEditingMode()).toBe(false);
    });
  });
});
