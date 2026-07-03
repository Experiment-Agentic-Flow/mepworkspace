import { IAssembly, IAssemblyCreationDefaults, PaginationMetadata } from '@hcworkspace/fabui/assemblies/model';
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

  // ─── Load assemblies ─────────────────────────────────────────────────────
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

  // ─── Get single assembly ─────────────────────────────────────────────────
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

  // ─── Creation defaults ───────────────────────────────────────────────────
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

  // ─── Create assembly ─────────────────────────────────────────────────────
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

  // ─── Update assembly ─────────────────────────────────────────────────────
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

  // ─── Delete assembly ─────────────────────────────────────────────────────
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

  // ─── Selection / mode ────────────────────────────────────────────────────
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

  // ─── Viewer ──────────────────────────────────────────────────────────────
  on(AssembliesActions.setActiveAssembly, (state, { assemblyId }) => ({
    ...state,
    activeAssemblyId: assemblyId,
  })),
  on(AssembliesActions.toggleBoundingBox, (state) => ({
    ...state,
    showBoundingBox: !state.showBoundingBox,
  })),

  // ─── Settings ────────────────────────────────────────────────────────────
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

  // ─── Lifecycle ────────────────────────────────────────────────────────────
  on(AssembliesActions.setSearchTerm, (state, { searchTerm }) => ({
    ...state,
    searchTerm,
  })),
  on(AssembliesActions.resetAssemblyMutationState, () => ({ ...initialState }))
);
