import { describe, expect, it } from '@jest/globals';
import { IAssembly } from '@hcworkspace/fabui/assemblies/models';
import * as AssembliesActions from './assemblies.actions';
import { AssembliesState, assembliesReducer, initialState } from './assemblies.reducer';

const createAssembly = (overrides: Partial<IAssembly> = {}): IAssembly => ({
  id: 'asm-1',
  prefix: 'A',
  number: 1,
  name: 'A-1',
  version: 0,
  source: 'user',
  color: '#ff0000',
  status: 'none',
  domain: null,
  parts: [],
  reviewRequired: false,
  partCount: 0,
  workPackage: null,
  project: { id: 'proj-1', name: 'Test Project', color: '#000000' },
  createInfo: { timestamp: null, trimbleId: null, email: null, firstName: null, lastName: null, fullName: null },
  updateInfo: { timestamp: null, trimbleId: null, email: null, firstName: null, lastName: null, fullName: null },
  ...overrides,
});

describe('assembliesReducer', () => {
  it('should return initial state on unknown action', () => {
    const state = assembliesReducer(undefined, { type: 'Unknown' } as any);
    expect(state).toEqual(initialState);
  });

  // â”€â”€â”€ Load assemblies â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
  it('should set loading on loadAssemblies', () => {
    const state = assembliesReducer(
      initialState,
      AssembliesActions.loadAssemblies({ request: { pagination: { pageIndex: 0, pageSize: 10 } } })
    );
    expect(state.loading).toBe(true);
    expect(state.error).toBeNull();
  });

  it('should populate assemblies on loadAssembliesSuccess', () => {
    const assemblies = [createAssembly()];
    const pagination = { pageIndex: 0, pageSize: 10, totalItems: 1 };
    const state = assembliesReducer(
      initialState,
      AssembliesActions.loadAssembliesSuccess({ assemblies, pagination })
    );
    expect(state.assemblies).toEqual(assemblies);
    expect(state.pagination).toEqual(pagination);
    expect(state.loading).toBe(false);
    expect(state.error).toBeNull();
  });

  it('should set error on loadAssembliesFailure', () => {
    const state = assembliesReducer(
      initialState,
      AssembliesActions.loadAssembliesFailure({ error: 'boom' })
    );
    expect(state.loading).toBe(false);
    expect(state.error).toBe('boom');
  });

  // â”€â”€â”€ Get single â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
  it('should set loading on getAssembly', () => {
    const state = assembliesReducer(initialState, AssembliesActions.getAssembly({ id: 'asm-1' }));
    expect(state.loading).toBe(true);
    expect(state.error).toBeNull();
  });

  it('should set error on getAssemblyFailure', () => {
    const state = assembliesReducer(initialState, AssembliesActions.getAssemblyFailure({ error: 'not found' }));
    expect(state.loading).toBe(false);
    expect(state.error).toBe('not found');
  });

  it('should set creationDefaultsLoading on getCreationDefaults', () => {
    const state = assembliesReducer(initialState, AssembliesActions.getCreationDefaults({ projectId: 'p1' }));
    expect(state.creationDefaultsLoading).toBe(true);
  });

  it('should set creationDefaults on getCreationDefaultsSuccess', () => {
    const defaults = { prefix: 'L', nextNumber: 5 };
    const state = assembliesReducer(initialState, AssembliesActions.getCreationDefaultsSuccess({ defaults }));
    expect(state.creationDefaults).toEqual(defaults);
    expect(state.creationDefaultsLoading).toBe(false);
  });

  it('should clear creationDefaultsLoading on getCreationDefaultsFailure', () => {
    const state = assembliesReducer(
      { ...initialState, creationDefaultsLoading: true },
      AssembliesActions.getCreationDefaultsFailure({ error: 'err' })
    );
    expect(state.creationDefaultsLoading).toBe(false);
  });

  it('should append new assembly on getAssemblySuccess when not in list', () => {
    const assembly = createAssembly({ id: 'asm-new' });
    const state = assembliesReducer(
      initialState,
      AssembliesActions.getAssemblySuccess({ assembly })
    );
    expect(state.assemblies).toContainEqual(assembly);
  });

  it('should replace existing assembly on getAssemblySuccess', () => {
    const existing: AssembliesState = {
      ...initialState,
      assemblies: [createAssembly({ id: 'asm-1', color: '#000' })],
    };
    const updated = createAssembly({ id: 'asm-1', color: '#fff' });
    const state = assembliesReducer(existing, AssembliesActions.getAssemblySuccess({ assembly: updated }));
    expect(state.assemblies[0].color).toBe('#fff');
    expect(state.assemblies.length).toBe(1);
  });

  // â”€â”€â”€ Create â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
  it('should set loading and clear createSuccess on createAssembly', () => {
    const state = assembliesReducer(
      { ...initialState, createSuccess: createAssembly() },
      AssembliesActions.createAssembly({ request: { projectId: 'p1', prefix: 'A', parts: [], color: '#f' } })
    );
    expect(state.loading).toBe(true);
    expect(state.createSuccess).toBeNull();
  });

  it('should set error on createAssemblyFailure', () => {
    const state = assembliesReducer(initialState, AssembliesActions.createAssemblyFailure({ error: 'conflict' }));
    expect(state.loading).toBe(false);
    expect(state.error).toBe('conflict');
  });

  it('should add assembly and set createSuccess on createAssemblySuccess', () => {
    const assembly = createAssembly({ id: 'asm-new' });
    const state = assembliesReducer(
      initialState,
      AssembliesActions.createAssemblySuccess({ assembly })
    );
    expect(state.assemblies).toContainEqual(assembly);
    expect(state.createSuccess).toEqual(assembly);
    expect(state.loading).toBe(false);
  });

  // â”€â”€â”€ Update â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
  it('should set loading and clear updateSuccess on updateAssembly', () => {
    const state = assembliesReducer(
      { ...initialState, updateSuccess: createAssembly() },
      AssembliesActions.updateAssembly({ id: 'asm-1', request: { operations: [] } })
    );
    expect(state.loading).toBe(true);
    expect(state.updateSuccess).toBeNull();
  });

  it('should set error on updateAssemblyFailure', () => {
    const state = assembliesReducer(initialState, AssembliesActions.updateAssemblyFailure({ error: 'patch failed' }));
    expect(state.loading).toBe(false);
    expect(state.error).toBe('patch failed');
  });

  it('should update assembly in list on updateAssemblySuccess', () => {
    const existing: AssembliesState = {
      ...initialState,
      assemblies: [createAssembly({ id: 'asm-1', color: '#old' })],
    };
    const updated = createAssembly({ id: 'asm-1', color: '#new' });
    const state = assembliesReducer(existing, AssembliesActions.updateAssemblySuccess({ assembly: updated }));
    expect(state.assemblies[0].color).toBe('#new');
    expect(state.updateSuccess).toEqual(updated);
  });

  // â”€â”€â”€ Delete â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
  it('should set loading and clear deleteSuccess on deleteAssembly', () => {
    const state = assembliesReducer(
      { ...initialState, deleteSuccess: 'old-id' },
      AssembliesActions.deleteAssembly({ id: 'asm-1' })
    );
    expect(state.loading).toBe(true);
    expect(state.deleteSuccess).toBeNull();
  });

  it('should set error on deleteAssemblyFailure', () => {
    const state = assembliesReducer(initialState, AssembliesActions.deleteAssemblyFailure({ error: 'delete failed' }));
    expect(state.loading).toBe(false);
    expect(state.error).toBe('delete failed');
  });

  it('should remove assembly from list on deleteAssemblySuccess', () => {
    const existing: AssembliesState = {
      ...initialState,
      assemblies: [createAssembly({ id: 'asm-1' }), createAssembly({ id: 'asm-2' })],
    };
    const state = assembliesReducer(existing, AssembliesActions.deleteAssemblySuccess({ id: 'asm-1' }));
    expect(state.assemblies).toHaveLength(1);
    expect(state.assemblies[0].id).toBe('asm-2');
    expect(state.deleteSuccess).toBe('asm-1');
  });

  // â”€â”€â”€ Selection / mode â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
  it('should set isCreationMode on enterCreationMode', () => {
    const state = assembliesReducer(initialState, AssembliesActions.enterCreationMode());
    expect(state.isCreationMode).toBe(true);
    expect(state.isEditMode).toBe(false);
  });

  it('should clear isCreationMode on exitCreationMode', () => {
    const state = assembliesReducer(
      { ...initialState, isCreationMode: true },
      AssembliesActions.exitCreationMode()
    );
    expect(state.isCreationMode).toBe(false);
  });

  it('should set editingAssemblyId on enterEditMode', () => {
    const state = assembliesReducer(initialState, AssembliesActions.enterEditMode({ assemblyId: 'asm-5' }));
    expect(state.isEditMode).toBe(true);
    expect(state.editingAssemblyId).toBe('asm-5');
    expect(state.isCreationMode).toBe(false);
  });

  it('should clear editingAssemblyId on exitEditMode', () => {
    const state = assembliesReducer(
      { ...initialState, isEditMode: true, editingAssemblyId: 'asm-5' },
      AssembliesActions.exitEditMode()
    );
    expect(state.isEditMode).toBe(false);
    expect(state.editingAssemblyId).toBeNull();
  });

  it('should replace selectedPartIds on setSelectedParts', () => {
    const state = assembliesReducer(
      { ...initialState, selectedPartIds: ['old'] },
      AssembliesActions.setSelectedParts({ partIds: ['p1', 'p2'] })
    );
    expect(state.selectedPartIds).toEqual(['p1', 'p2']);
  });

  it('should add partId on addToSelection when not already selected', () => {
    const state = assembliesReducer(
      { ...initialState, selectedPartIds: ['p1'] },
      AssembliesActions.addToSelection({ partId: 'p2' })
    );
    expect(state.selectedPartIds).toEqual(['p1', 'p2']);
  });

  it('should not duplicate partId on addToSelection when already selected', () => {
    const state = assembliesReducer(
      { ...initialState, selectedPartIds: ['p1'] },
      AssembliesActions.addToSelection({ partId: 'p1' })
    );
    expect(state.selectedPartIds).toEqual(['p1']);
  });

  it('should remove partId on removeFromSelection', () => {
    const state = assembliesReducer(
      { ...initialState, selectedPartIds: ['p1', 'p2'] },
      AssembliesActions.removeFromSelection({ partId: 'p1' })
    );
    expect(state.selectedPartIds).toEqual(['p2']);
  });

  it('should clear selectedPartIds on clearSelection', () => {
    const state = assembliesReducer(
      { ...initialState, selectedPartIds: ['p1', 'p2'] },
      AssembliesActions.clearSelection()
    );
    expect(state.selectedPartIds).toEqual([]);
  });

  // â”€â”€â”€ Viewer â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
  it('should set activeAssemblyId on setActiveAssembly', () => {
    const state = assembliesReducer(initialState, AssembliesActions.setActiveAssembly({ assemblyId: 'asm-3' }));
    expect(state.activeAssemblyId).toBe('asm-3');
  });

  it('should toggle showBoundingBox on toggleBoundingBox', () => {
    const state1 = assembliesReducer(initialState, AssembliesActions.toggleBoundingBox());
    expect(state1.showBoundingBox).toBe(true);
    const state2 = assembliesReducer(state1, AssembliesActions.toggleBoundingBox());
    expect(state2.showBoundingBox).toBe(false);
  });

  // â”€â”€â”€ Settings â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
  it('should set colorizeEnabled on setColorizeEnabled', () => {
    const state = assembliesReducer(initialState, AssembliesActions.setColorizeEnabled({ enabled: true }));
    expect(state.colorizeEnabled).toBe(true);
  });

  it('should set tagsEnabled on setTagsEnabled', () => {
    const state = assembliesReducer(initialState, AssembliesActions.setTagsEnabled({ enabled: true }));
    expect(state.tagsEnabled).toBe(true);
  });

  it('should set selectionMode on setSelectionMode', () => {
    const state = assembliesReducer(initialState, AssembliesActions.setSelectionMode({ mode: 'parts' }));
    expect(state.selectionMode).toBe('parts');
  });

  // â”€â”€â”€ Lifecycle â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
  it('should update searchTerm on setSearchTerm', () => {
    const state = assembliesReducer(initialState, AssembliesActions.setSearchTerm({ searchTerm: 'pipe' }));
    expect(state.searchTerm).toBe('pipe');
  });

  it('should reset to initial state on resetAssemblyMutationState', () => {
    const dirty: AssembliesState = {
      ...initialState,
      assemblies: [createAssembly()],
      loading: true,
      isCreationMode: true,
      colorizeEnabled: true,
    };
    const state = assembliesReducer(dirty, AssembliesActions.resetAssemblyMutationState());
    expect(state).toEqual(initialState);
  });
});
