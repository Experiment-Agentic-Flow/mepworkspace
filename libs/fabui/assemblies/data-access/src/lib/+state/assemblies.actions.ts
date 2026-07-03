import { createAction, props } from '@ngrx/store';
import {
  IAssembly,
  IAssemblyCreationDefaults,
  ICreateAssemblyRequest,
  IPatchAssemblyRequest,
  ISearchAssembliesRequest,
  PaginationMetadata,
} from '@hcworkspace/fabui/assemblies/model';

// ─── Query: list ─────────────────────────────────────────────────────────────

export const loadAssemblies = createAction(
  '[FabAssemblies] Load Assemblies',
  props<{ request: ISearchAssembliesRequest; apiMessagesContext?: string }>()
);
export const loadAssembliesSuccess = createAction(
  '[FabAssemblies] Load Assemblies Success',
  props<{ assemblies: IAssembly[]; pagination: PaginationMetadata }>()
);
export const loadAssembliesFailure = createAction(
  '[FabAssemblies] Load Assemblies Failure',
  props<{ error: string }>()
);

// ─── Query: single ────────────────────────────────────────────────────────────

export const getAssembly = createAction(
  '[FabAssemblies] Get Assembly',
  props<{ id: string; apiMessagesContext?: string }>()
);
export const getAssemblySuccess = createAction(
  '[FabAssemblies] Get Assembly Success',
  props<{ assembly: IAssembly }>()
);
export const getAssemblyFailure = createAction(
  '[FabAssemblies] Get Assembly Failure',
  props<{ error: string }>()
);

// ─── Query: creation defaults ────────────────────────────────────────────────

export const getCreationDefaults = createAction(
  '[FabAssemblies] Get Creation Defaults',
  props<{ projectId: string; prefix?: string; apiMessagesContext?: string }>()
);
export const getCreationDefaultsSuccess = createAction(
  '[FabAssemblies] Get Creation Defaults Success',
  props<{ defaults: IAssemblyCreationDefaults }>()
);
export const getCreationDefaultsFailure = createAction(
  '[FabAssemblies] Get Creation Defaults Failure',
  props<{ error: string }>()
);

// ─── CRUD: create ─────────────────────────────────────────────────────────────

export const createAssembly = createAction(
  '[FabAssemblies] Create Assembly',
  props<{ request: ICreateAssemblyRequest; apiMessagesContext?: string }>()
);
export const createAssemblySuccess = createAction(
  '[FabAssemblies] Create Assembly Success',
  props<{ assembly: IAssembly }>()
);
export const createAssemblyFailure = createAction(
  '[FabAssemblies] Create Assembly Failure',
  props<{ error: string }>()
);

// ─── CRUD: update (patch) ─────────────────────────────────────────────────────

export const updateAssembly = createAction(
  '[FabAssemblies] Update Assembly',
  props<{ id: string; request: IPatchAssemblyRequest; apiMessagesContext?: string }>()
);
export const updateAssemblySuccess = createAction(
  '[FabAssemblies] Update Assembly Success',
  props<{ assembly: IAssembly }>()
);
export const updateAssemblyFailure = createAction(
  '[FabAssemblies] Update Assembly Failure',
  props<{ error: string }>()
);

// ─── CRUD: delete ────────────────────────────────────────────────────────────

export const deleteAssembly = createAction(
  '[FabAssemblies] Delete Assembly',
  props<{ id: string; apiMessagesContext?: string }>()
);
export const deleteAssemblySuccess = createAction(
  '[FabAssemblies] Delete Assembly Success',
  props<{ id: string }>()
);
export const deleteAssemblyFailure = createAction(
  '[FabAssemblies] Delete Assembly Failure',
  props<{ error: string }>()
);

// ─── Selection / mode ────────────────────────────────────────────────────────

export const enterCreationMode = createAction('[FabAssemblies] Enter Creation Mode');
export const exitCreationMode = createAction('[FabAssemblies] Exit Creation Mode');
export const enterEditMode = createAction(
  '[FabAssemblies] Enter Edit Mode',
  props<{ assemblyId: string }>()
);
export const exitEditMode = createAction('[FabAssemblies] Exit Edit Mode');

export const setSelectedParts = createAction(
  '[FabAssemblies] Set Selected Parts',
  props<{ partIds: string[] }>()
);
export const addToSelection = createAction(
  '[FabAssemblies] Add To Selection',
  props<{ partId: string }>()
);
export const removeFromSelection = createAction(
  '[FabAssemblies] Remove From Selection',
  props<{ partId: string }>()
);
export const clearSelection = createAction('[FabAssemblies] Clear Selection');

// ─── Viewer ───────────────────────────────────────────────────────────────────

export const setActiveAssembly = createAction(
  '[FabAssemblies] Set Active Assembly',
  props<{ assemblyId: string | null }>()
);
export const toggleBoundingBox = createAction('[FabAssemblies] Toggle Bounding Box');

// ─── Settings (persisted to localStorage) ────────────────────────────────────

export const setColorizeEnabled = createAction(
  '[FabAssemblies] Set Colorize Enabled',
  props<{ enabled: boolean }>()
);
export const setTagsEnabled = createAction(
  '[FabAssemblies] Set Tags Enabled',
  props<{ enabled: boolean }>()
);
export const setSelectionMode = createAction(
  '[FabAssemblies] Set Selection Mode',
  props<{ mode: 'assemblies' | 'parts' }>()
);

// ─── Lifecycle ────────────────────────────────────────────────────────────────

export const setSearchTerm = createAction(
  '[FabAssemblies] Set Search Term',
  props<{ searchTerm: string }>()
);
export const resetAssemblyMutationState = createAction('[FabAssemblies] Reset Mutation State');
