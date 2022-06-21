import { AssemblyFolder } from '@hcworkspace/shared/assemblies/model';
import { createReducer, on, Action } from '@ngrx/store';

import * as AssembliesActions from './assemblies.actions';

export const ASSEMBLIES_FEATURE_KEY = 'assemblies';

export interface AssembliesState {
  isAssetManagerLoaded: boolean;
  folders: AssemblyFolder[]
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
  on(AssembliesActions.deleteFolderSuccess, (state, action) => {
    let deletedFolders = new Array<string>();
    //stores delete folder from UI. in this list will also add all its children(they must be deleted too)
    deletedFolders.push(action.folderId);

    const stateFolders = [...state.folders];

    while (deletedFolders.length > 0) {
      //temp list of folder that are children of any folder that must be deleted
      const toBeDeleted = new Array<string>();
      for (let i = 0; i < stateFolders.length; i++) {
        const item = stateFolders[i];

        if (deletedFolders.find(folderId => folderId === item.id)) {
          stateFolders.splice(i, 1);
          i--;
        }
        else if (deletedFolders.find(folderId => folderId === item.parentId)) {
          toBeDeleted.push(item.id);
          stateFolders.splice(i, 1);
          i--;
        }
      }
      deletedFolders = toBeDeleted;
    }
    return {
      ...state,
      folders: [...stateFolders]
    }
  }),
);

export function reducer(state: AssembliesState | undefined, action: Action) {
  return assembliesReducer(state, action);
}
