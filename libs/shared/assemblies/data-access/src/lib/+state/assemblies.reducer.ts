import { createReducer, on, Action } from '@ngrx/store';

import * as AssembliesActions from './assemblies.actions';

export const ASSEMBLIES_FEATURE_KEY = 'assemblies';

export interface AssembliesState {
  isAssetManagerLoaded: boolean;
  folders: any[]
}

export interface AssembliesPartialState {
  readonly [ASSEMBLIES_FEATURE_KEY]: AssembliesState;
}

export const initialState: AssembliesState = {
  isAssetManagerLoaded: false,
  folders: []
};

const assembliesReducer = createReducer(
    initialState,
    on(AssembliesActions.setAssetManager, (state) => ({ ...state, isAssetManagerLoaded: false })),
  on(AssembliesActions.setAssetManagerSuccess, (state, { isConfigured }) => ({ ...state, isAssetManagerLoaded: isConfigured })),
  on(AssembliesActions.loadFoldersSuccess, (state, action) => ({
    ...state,
    folders: [...state.folders, ...action.folders],
  })),
  on(AssembliesActions.createFolderSuccess, (state, action) => ({
    ...state,
    folders: action.addToState ? [action.newFolder, ...state.folders] : [...state.folders],
  })),
  on(AssembliesActions.unloadFolders, (state, action) => ({
    ...state,
    folders: (state.folders.filter((obj) => {
      return obj.parentId !== action.parentFolderId
    }))
  })),
);

export function reducer(state: AssembliesState | undefined, action: Action) {
    return assembliesReducer(state, action);
}
