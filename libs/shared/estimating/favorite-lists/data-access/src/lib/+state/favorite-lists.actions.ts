import { createAction, props } from '@ngrx/store';
import { FavoritesFolder } from '../models/favorites-folder';

export const industrySelected = createAction('[Favorite-lists] Set active industry', props<{ industry: string }>());
export const loadFolders = createAction('[Favorite-lists] Load Folders', props<{ activeIndustry: string }>());
export const loadFoldersSuccess = createAction('[Favorite-lists] Load Folders Success', props<{ loadedFolders: FavoritesFolder[] }>());
export const loadFoldersFailure = createAction('[Favorite-lists] Load Folders Failure', props<{ error: string }>());
export const addExpandedFolderKey = createAction('[Favorite-lists] Add Expanded Folder Key',props<{ folderKey: string }>());
export const removeExpandedFolderKey = createAction('[Favorite-lists] Remove Expanded Folder Key',props<{ folderKey: string }>());
export const selectFolder = createAction('[Favorite-lists] Select Folder', props<{ selectedFolder: FavoritesFolder; activeIndustry: string }>());
export const clearState = createAction('[Favorite-lists] Clear state');

