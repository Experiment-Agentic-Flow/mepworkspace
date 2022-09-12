import { Assembly, AssemblyFolder, AssemblyItem, AssemblyItemDomain, TopazItemDomain } from '@hcworkspace/shared/assemblies/model';
import { createAction, props } from '@ngrx/store';

export const loadFolders = createAction('[Assemblies] Load Folders', props<{ parentFolderId: string }>());

export const loadFoldersSuccess = createAction(
  '[Assemblies] Load Folders Success',
  props<{ folders: AssemblyFolder[] }>()
);

export const loadFoldersFailure = createAction('[Assemblies] Load Folders Failure', props<{ error: any }>());

export const unloadFolders = createAction('[Assemblies] Unload Folders', props<{ parentFolderId: string }>());

export const createFolder = createAction(
  '[Assemblies] Create Folder',
  props<{ newFolderName: string; parentFolderId: string; addToState: boolean }>()
);

export const createFolderSuccess = createAction(
  '[Assemblies] Create Folder Success',
  props<{ newFolder: AssemblyFolder; addToState: boolean }>()
);

export const createFolderFailure = createAction('[Assemblies] Create Folder Failure', props<{ error: any }>());

export const createFolderStructure = createAction('[Assemblies] CreateFolderStructure');

export const createFolderStructureSuccess = createAction('[Assemblies] CreateFolderStructureSuccess');

export const addAssemblyItem = createAction('[Assemblies] AddAssemblyItem', props<{ item: TopazItemDomain }>());
export const addAssemblyItemSuccess = createAction(
  '[Assemblies] AddAssemblyItemSuccess',
  props<{ assemblyItem: AssemblyItem }>()
);
export const addAssemblyItemIn3DSuccess = createAction(
  '[Assemblies] AddAssemblyItemIn3DSuccess'
);
export const addAssemblyItemFailure = createAction('[Assemblies] AddAssemblyItemFailure', props<{ error: any }>());

export const deleteAssemblyItem = createAction('[Assemblies] DeleteAssemblyItem', props<{ id: string }>());
export const deleteAssemblyItemSuccess = createAction(
  '[Assemblies] DeleteAssemblyItemSuccess',
  props<{ id: string }>()
);
export const deleteAssemblyItemIn3DSuccess = createAction(
  '[Assemblies] DeleteAssemblyItemIn3DSuccess',
  props<{ id: string }>()
);
export const deleteAssemblyItemFailure = createAction(
  '[Assemblies] DeleteAssemblyItemFailure',
  props<{ error: any }>()
);

export const loadAssemblyItems = createAction(
  '[Assemblies] LoadAssemblyItems',
  props<{ selectedAssemblyId: string }>()
);
export const loadAssemblyItemsSuccess = createAction(
  '[Assemblies] LoadAssemblyItemsSuccess'
);
export const loadAssemblyItemsFailure = createAction('[Assemblies] Create Folder Failure', props<{ error: any }>());

export const getAssembly = createAction('[Assemblies] GetAssembly', props<{ name: string }>());
export const getAssemblySuccess = createAction('[Assemblies] GetAssemblySuccess');
export const getAssemblyFailure = createAction('[Assemblies] GetAssemblyFailure', props<{ error: any }>());

export const deleteFolder = createAction('[Assemblies] Delete Folder', props<{ folderId: string }>());

export const deleteFolderSuccess = createAction('[Assemblies] Delete Folder Success', props<{ folderId: string }>());

export const deleteFolderFailure = createAction('[Assemblies] Delete Folder Failure', props<{ error: any }>());

export const selectFolder = createAction('[Assemblies] Select Folder', props<{ folder: AssemblyFolder }>());

export const resetError = createAction('[Assemblies] Reset error');

export const selectAssembly = createAction('[Assemblies] Select Assembly', props<{ assembly: Assembly }>());

export const createAssembly = createAction('[Assemblies] Create Assembly');

export const saveAssembly = createAction('[Assemblies] Save Assembly', props<{ name: string }>());
export const saveAssemblySuccess = createAction('[Assemblies] Save Assembly Success');
export const saveAssemblyFailure = createAction('[Assemblies] Save Assembly Failure', props<{ error: any }>());

export const addTopazItemDomain = createAction('[Assemblies] Add Topaz Item Domain', props<{ topazItem: TopazItemDomain }>());
export const addAssemblyItemDomain = createAction('[Assemblies] Add Assembly Item Domain', props<{ assemblyItem: AssemblyItemDomain }>());

