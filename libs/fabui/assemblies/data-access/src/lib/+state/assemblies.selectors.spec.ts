import { describe, expect, it } from '@jest/globals';
import { IAssembly } from '@hcworkspace/fabui/assemblies/models';
import { AssembliesState, initialState } from './assemblies.reducer';
import { assembliesQuery } from './assemblies.selectors';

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

describe('assembliesQuery', () => {
  const state: AssembliesState = {
    ...initialState,
    assemblies: [
      createAssembly({ id: 'asm-1' }),
      createAssembly({ id: 'asm-2', color: '#0000ff' }),
    ],
    loading: true,
    error: 'oops',
    selectedPartIds: ['p1', 'p2'],
    isCreationMode: true,
    isEditMode: false,
    editingAssemblyId: null,
    createSuccess: createAssembly({ id: 'asm-create' }),
    updateSuccess: createAssembly({ id: 'asm-update' }),
    deleteSuccess: 'asm-del',
    pagination: { pageIndex: 0, pageSize: 10, totalItems: 2 },
    colorizeEnabled: true,
    tagsEnabled: false,
    selectionMode: 'parts',
    showBoundingBox: true,
    activeAssemblyId: 'asm-1',
    searchTerm: 'pipe',
    creationDefaults: { prefix: 'A', nextNumber: 3 },
    creationDefaultsLoading: false,
  };

  it('should select assemblies list', () => {
    expect(assembliesQuery.getAssemblies.projector(state)).toHaveLength(2);
  });

  it('should select loading and error', () => {
    expect(assembliesQuery.getLoading.projector(state)).toBe(true);
    expect(assembliesQuery.getError.projector(state)).toBe('oops');
  });

  it('should select selectedPartIds', () => {
    expect(assembliesQuery.getSelectedPartIds.projector(state)).toEqual(['p1', 'p2']);
  });

  it('should select mode flags', () => {
    expect(assembliesQuery.getIsCreationMode.projector(state)).toBe(true);
    expect(assembliesQuery.getIsEditMode.projector(state)).toBe(false);
    expect(assembliesQuery.getEditingAssemblyId.projector(state)).toBeNull();
  });

  it('should select mutation success values', () => {
    expect(assembliesQuery.getCreateSuccess.projector(state)?.id).toBe('asm-create');
    expect(assembliesQuery.getUpdateSuccess.projector(state)?.id).toBe('asm-update');
    expect(assembliesQuery.getDeleteSuccess.projector(state)).toBe('asm-del');
  });

  it('should select pagination and searchTerm', () => {
    expect(assembliesQuery.getPagination.projector(state)).toEqual({ pageIndex: 0, pageSize: 10, totalItems: 2 });
    expect(assembliesQuery.getSearchTerm.projector(state)).toBe('pipe');
  });

  it('should select viewer state', () => {
    expect(assembliesQuery.getActiveAssemblyId.projector(state)).toBe('asm-1');
    expect(assembliesQuery.getShowBoundingBox.projector(state)).toBe(true);
  });

  it('should select activeAssembly by activeAssemblyId', () => {
    const result = assembliesQuery.getActiveAssembly.projector(state.assemblies, 'asm-1');
    expect(result?.id).toBe('asm-1');
  });

  it('should return undefined from getActiveAssembly when activeAssemblyId is null', () => {
    const result = assembliesQuery.getActiveAssembly.projector(state.assemblies, null);
    expect(result).toBeUndefined();
  });

  it('should compute selectedPartCount and hasSelectedParts', () => {
    expect(assembliesQuery.getSelectedPartCount.projector(state)).toBe(2);
    expect(assembliesQuery.getHasSelectedParts.projector(state)).toBe(true);
  });

  it('should return false for hasSelectedParts when no parts selected', () => {
    expect(assembliesQuery.getHasSelectedParts.projector({ ...state, selectedPartIds: [] } as any)).toBe(false);
  });

  it('should select settings', () => {
    expect(assembliesQuery.getColorizeEnabled.projector(state)).toBe(true);
    expect(assembliesQuery.getTagsEnabled.projector(state)).toBe(false);
    expect(assembliesQuery.getSelectionMode.projector(state)).toBe('parts');
  });

  it('should select creationDefaults', () => {
    expect(assembliesQuery.getCreationDefaults.projector(state)).toEqual({ prefix: 'A', nextNumber: 3 });
    expect(assembliesQuery.getCreationDefaultsLoading.projector(state)).toBe(false);
  });

  it('should find assembly by id', () => {
    const selector = assembliesQuery.selectAssemblyById('asm-2');
    expect(selector.projector(state.assemblies)?.color).toBe('#0000ff');
  });

  it('should return undefined for non-existent id', () => {
    const selector = assembliesQuery.selectAssemblyById('asm-999');
    expect(selector.projector(state.assemblies)).toBeUndefined();
  });

  it('should select editing assembly when editingAssemblyId is set', () => {
    const editState: AssembliesState = { ...state, editingAssemblyId: 'asm-2' };
    const result = assembliesQuery.selectEditingAssembly.projector(editState.assemblies, editState.editingAssemblyId);
    expect(result?.id).toBe('asm-2');
  });

  it('should return undefined from selectEditingAssembly when no editingAssemblyId', () => {
    const result = assembliesQuery.selectEditingAssembly.projector(state.assemblies, null);
    expect(result).toBeUndefined();
  });
});
