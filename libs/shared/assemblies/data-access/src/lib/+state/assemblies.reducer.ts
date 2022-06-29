import { AssemblyFolder, AssemblyItem } from '@hcworkspace/shared/assemblies/model';
import { Action, createReducer, on } from '@ngrx/store';

import * as AssembliesActions from './assemblies.actions';

export const ASSEMBLIES_FEATURE_KEY = 'assemblies';

export interface AssembliesState {
  isAssetManagerLoaded: boolean;
  folders: AssemblyFolder[],
  assemblyItems: AssemblyItem[],
}

export interface AssembliesPartialState {
  readonly [ASSEMBLIES_FEATURE_KEY]: AssembliesState;
}

export const initialState: AssembliesState = {
  isAssetManagerLoaded: false,
  folders: [],
  assemblyItems: []
};

const assembliesReducer = createReducer(
  initialState,
  on(AssembliesActions.setAssetManager, (state) => ({ ...state, isAssetManagerLoaded: false })),
  on(AssembliesActions.setAssetManagerSuccess, (state, { isConfigured }) => ({ ...state, isAssetManagerLoaded: isConfigured })),
  on(AssembliesActions.loadFoldersSuccess, (state, action) => {
    //Take latest folders information from the service
    //Concat new data to existing state data
    //Map based on id to exclude duplicate folders
    //Set unique folders into state
    const allFolders = action.folders.concat(state.folders);
    const uniqueFolders = [...new Map(allFolders.map(folder => [folder.id, folder])).values()];
    return {
      ...state,
      folders: [...uniqueFolders],
    }
  }),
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

  on(AssembliesActions.addAssemblyItem, (state, action) => ({
    ...state,
    assemblyItems: [action.item, ...state.assemblyItems],
  })),
  on(AssembliesActions.loadAssemblyItemsSuccess, (state, action) => ({
    ...state,
    assemblyItems: [...action.items],
  })),
);

export function reducer(state: AssembliesState | undefined, action: Action) {
  return assembliesReducer(state, action);
}
