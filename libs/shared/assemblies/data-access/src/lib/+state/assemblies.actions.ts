import { AssemblyFolder } from '@hcworkspace/shared/assemblies/model';
import { createAction, props } from '@ngrx/store';

export const setAssetManager = createAction('[Assemblies] SetAssetManager', props<{ accessToken: string, idToken: string }>());
export const setAssetManagerSuccess = createAction('[Assemblies] SetAssetManagerSuccess', props<{ isConfigured: boolean }>());

export const loadFolders = createAction('[Assemblies] Load Folders', props<{ parentFolderId: string }>());

export const loadFoldersSuccess = createAction('[Assemblies] Load Folders Success', props<{ folders: AssemblyFolder[] }>());

export const loadFoldersFailure = createAction('[Assemblies] Load Folders Failure', props<{ error: any }>());

export const unloadFolders = createAction('[Assemblies] Unload Folders', props<{ parentFolderId: string }>());

export const createFolder = createAction('[Assemblies] Create Folder', props<{ newFolderName: string, parentFolderId: string, addToState: boolean }>());

export const createFolderSuccess = createAction('[Assemblies] Create Folder Success', props<{ newFolder: AssemblyFolder, addToState: boolean }>());

export const createFolderFailure = createAction('[Assemblies] Create Folder Failure', props<{ error: any }>());

export const createFolderStructure = createAction('[Assemblies] CreateFolderStructure');
export const createFolderStructureSuccess = createAction('[Assemblies] CreateFolderStructureSuccess');

export const deleteFolder = createAction('[Assemblies] Delete Folder', props<{ folderId: string }>());

export const deleteFolderSuccess = createAction('[Assemblies] Delete Folder Success', props<{ folderId: string }>());

export const deleteFolderFailure = createAction('[Assemblies] Delete Folder Failure', props<{ error: any }>());
