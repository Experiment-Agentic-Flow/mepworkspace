import { IAssembly, IAssemblyCreationDefaults, PaginationMetadata } from '@hcworkspace/fabui/assemblies/models';
import { createReducer, on } from '@ngrx/store';
import * as AssembliesActions from './assemblies.actions';

export const ASSEMBLIES_FEATURE_KEY = 'fabuiAssemblies';

export interface AssembliesState {
  assemblies: IAssembly[];
  loading: boolean;
  error: string | null;
  selectedPartIds: string[];
  isCreationMode: boolean;
  isEditMode: boolean;
  editingAssemblyId: string | null;
  createSuccess: IAssembly | null;
  updateSuccess: IAssembly | null;
  deleteSuccess: string | null;
  creationDefaults: IAssemblyCreationDefaults | null;
  creationDefaultsLoading: boolean;
  pagination: PaginationMetadata;
  searchTerm: string;
  activeAssemblyId: string | null;
  showBoundingBox: boolean;
  colorizeEnabled: boolean;
  tagsEnabled: boolean;
  selectionMode: 'assemblies' | 'parts';
}

export const initialState: AssembliesState = {
  assemblies: [],
  loading: false,
  error: null,
  selectedPartIds: [],
  isCreationMode: false,
  isEditMode: false,
  editingAssemblyId: null,
  createSuccess: null,
  updateSuccess: null,
  deleteSuccess: null,
  creationDefaults: null,
  creationDefaultsLoading: false,
  pagination: {},
  searchTerm: '',
  activeAssemblyId: null,
  showBoundingBox: false,
  colorizeEnabled: false,
  tagsEnabled: false,
  selectionMode: 'assemblies',
};

export const assembliesReducer = createReducer(
  initialState,

  // â”€â”€â”€ Load assemblies â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
  on(AssembliesActions.loadAssemblies, (state) => ({
    ...state,
    loading: true,
    error: null,
  })),
  on(AssembliesActions.loadAssembliesSuccess, (state, { assemblies, pagination }) => ({
    ...state,
    assemblies,
    pagination,
    loading: false,
    error: null,
  })),
  on(AssembliesActions.loadAssembliesFailure, (state, { error }) => ({
    ...state,
    loading: false,
    error,
  })),

  // â”€â”€â”€ Get single assembly â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
  on(AssembliesActions.getAssembly, (state) => ({
    ...state,
    loading: true,
    error: null,
  })),
  on(AssembliesActions.getAssemblySuccess, (state, { assembly }) => ({
    ...state,
    assemblies: state.assemblies.some((a) => a.id === assembly.id)
      ? state.assemblies.map((a) => (a.id === assembly.id ? assembly : a))
      : [...state.assemblies, assembly],
    loading: false,
    error: null,
  })),
  on(AssembliesActions.getAssemblyFailure, (state, { error }) => ({
    ...state,
    loading: false,
    error,
  })),

  // â”€â”€â”€ Creation defaults â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
  on(AssembliesActions.getCreationDefaults, (state) => ({
    ...state,
    creationDefaultsLoading: true,
  })),
  on(AssembliesActions.getCreationDefaultsSuccess, (state, { defaults }) => ({
    ...state,
    creationDefaults: defaults,
    creationDefaultsLoading: false,
  })),
  on(AssembliesActions.getCreationDefaultsFailure, (state) => ({
    ...state,
    creationDefaultsLoading: false,
  })),

  // â”€â”€â”€ Create assembly â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
  on(AssembliesActions.createAssembly, (state) => ({
    ...state,
    loading: true,
    error: null,
    createSuccess: null,
  })),
  on(AssembliesActions.createAssemblySuccess, (state, { assembly }) => ({
    ...state,
    assemblies: [...state.assemblies, assembly],
    loading: false,
    createSuccess: assembly,
    error: null,
  })),
  on(AssembliesActions.createAssemblyFailure, (state, { error }) => ({
    ...state,
    loading: false,
    error,
  })),

  // â”€â”€â”€ Update assembly â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
  on(AssembliesActions.updateAssembly, (state) => ({
    ...state,
    loading: true,
    error: null,
    updateSuccess: null,
  })),
  on(AssembliesActions.updateAssemblySuccess, (state, { assembly }) => ({
    ...state,
    assemblies: state.assemblies.map((a) => (a.id === assembly.id ? assembly : a)),
    loading: false,
    updateSuccess: assembly,
    error: null,
  })),
  on(AssembliesActions.updateAssemblyFailure, (state, { error }) => ({
    ...state,
    loading: false,
    error,
  })),

  // â”€â”€â”€ Delete assembly â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
  on(AssembliesActions.deleteAssembly, (state) => ({
    ...state,
    loading: true,
    error: null,
    deleteSuccess: null,
  })),
  on(AssembliesActions.deleteAssemblySuccess, (state, { id }) => ({
    ...state,
    assemblies: state.assemblies.filter((a) => a.id !== id),
    loading: false,
    deleteSuccess: id,
    error: null,
  })),
  on(AssembliesActions.deleteAssemblyFailure, (state, { error }) => ({
    ...state,
    loading: false,
    error,
  })),

  // â”€â”€â”€ Selection / mode â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
  on(AssembliesActions.enterCreationMode, (state) => ({
    ...state,
    isCreationMode: true,
    isEditMode: false,
    editingAssemblyId: null,
  })),
  on(AssembliesActions.exitCreationMode, (state) => ({
    ...state,
    isCreationMode: false,
  })),
  on(AssembliesActions.enterEditMode, (state, { assemblyId }) => ({
    ...state,
    isEditMode: true,
    isCreationMode: false,
    editingAssemblyId: assemblyId,
  })),
  on(AssembliesActions.exitEditMode, (state) => ({
    ...state,
    isEditMode: false,
    editingAssemblyId: null,
  })),

  on(AssembliesActions.setSelectedParts, (state, { partIds }) => ({
    ...state,
    selectedPartIds: partIds,
  })),
  on(AssembliesActions.addToSelection, (state, { partId }) => ({
    ...state,
    selectedPartIds: state.selectedPartIds.includes(partId)
      ? state.selectedPartIds
      : [...state.selectedPartIds, partId],
  })),
  on(AssembliesActions.removeFromSelection, (state, { partId }) => ({
    ...state,
    selectedPartIds: state.selectedPartIds.filter((id) => id !== partId),
  })),
  on(AssembliesActions.clearSelection, (state) => ({
    ...state,
    selectedPartIds: [],
  })),

  // â”€â”€â”€ Viewer â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
  on(AssembliesActions.setActiveAssembly, (state, { assemblyId }) => ({
    ...state,
    activeAssemblyId: assemblyId,
  })),
  on(AssembliesActions.toggleBoundingBox, (state) => ({
    ...state,
    showBoundingBox: !state.showBoundingBox,
  })),

  // â”€â”€â”€ Settings â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
  on(AssembliesActions.setColorizeEnabled, (state, { enabled }) => ({
    ...state,
    colorizeEnabled: enabled,
  })),
  on(AssembliesActions.setTagsEnabled, (state, { enabled }) => ({
    ...state,
    tagsEnabled: enabled,
  })),
  on(AssembliesActions.setSelectionMode, (state, { mode }) => ({
    ...state,
    selectionMode: mode,
  })),

  // â”€â”€â”€ Lifecycle â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
  on(AssembliesActions.setSearchTerm, (state, { searchTerm }) => ({
    ...state,
    searchTerm,
  })),
  on(AssembliesActions.resetAssemblyMutationState, () => ({ ...initialState }))
);
