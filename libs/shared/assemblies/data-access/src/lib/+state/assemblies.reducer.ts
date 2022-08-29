import { Assembly, AssemblyFolder, AssemblyItem, FolderStatusMode } from '@hcworkspace/shared/assemblies/model';
import { Action, createReducer, on } from '@ngrx/store';

import * as AssembliesActions from './assemblies.actions';

export const ASSEMBLIES_FEATURE_KEY = 'assemblies';

export interface AssembliesState {
  folders: AssemblyFolder[];
  assemblyItems: AssemblyItem[];
  selectedFolder: AssemblyFolder;
  selectedAssembly: Assembly;
  error: any;
  saveFolderStatus: string;
}

export interface AssembliesPartialState {
  readonly [ASSEMBLIES_FEATURE_KEY]: AssembliesState;
}

export const initialState: AssembliesState = {
  folders: [],
  assemblyItems: [],
  selectedFolder: null,
  selectedAssembly: null,
  error: null,
  saveFolderStatus: null,
};

const assembliesReducer = createReducer(
  initialState,
  on(AssembliesActions.loadFoldersSuccess, (state, action) => {
    //Take latest folders information from the service
    //Concat new data to existing state data
    //Map based on id to exclude duplicate folders
    //Set unique folders into state
    const allFolders = action.folders.concat(state.folders);
    const uniqueFolders = [...new Map(allFolders.map((folder) => [folder.id, folder])).values()];
    return {
      ...state,
      folders: [...uniqueFolders],
    };
  }),
  on(AssembliesActions.createFolder, (state) => ({
    ...state,
    saveFolderStatus: FolderStatusMode.None,
    error: null,
  })),
  on(AssembliesActions.createFolderSuccess, (state, action) => ({
    ...state,
    folders: action.addToState ? [action.newFolder, ...state.folders] : [...state.folders],
    error: null,
    saveFolderStatus: FolderStatusMode.Done,
  })),

  on(AssembliesActions.createFolderFailure, (state, action) => ({
    ...state,
    error: action.error,
    saveFolderStatus: FolderStatusMode.Pending,
  })),

  on(AssembliesActions.resetError, (state) => ({
    ...state,
    error: null,
  })),

  on(AssembliesActions.unloadFolders, (state, action) => ({
    ...state,
    folders: state.folders.filter((obj) => {
      return obj.parentId !== action.parentFolderId;
    }),
  })),

  on(AssembliesActions.addAssemblyItemSuccess, (state, action) => ({
    ...state,
    assemblyItems: [action.item, ...state.assemblyItems],
  })),
  on(AssembliesActions.loadAssemblyItems, (state) => ({
    ...state,
    assemblyItems: [],
  })),
  on(AssembliesActions.loadAssemblyItemsSuccess, (state, action) => ({
    ...state,
    assemblyItems: [...action.items],
  })),
  on(AssembliesActions.createAssembly, (state) => ({
    ...state,
    assemblyItems: [],
    selectedAssembly: null,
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

        if (deletedFolders.find((folderId) => folderId === item.id)) {
          stateFolders.splice(i, 1);
          i--;
        } else if (deletedFolders.find((folderId) => folderId === item.parentId)) {
          toBeDeleted.push(item.id);
          stateFolders.splice(i, 1);
          i--;
        }
      }
      deletedFolders = toBeDeleted;
    }
    return {
      ...state,
      folders: [...stateFolders],
      selectedFolder: null,
    };
  }),
  on(AssembliesActions.selectFolder, (state, action) => ({
    ...state,
    selectedFolder: action.folder,
  })),
  on(AssembliesActions.selectAssembly, (state, action) => ({
    ...state,
    selectedAssembly: action.assembly,
  })),
  on(AssembliesActions.deleteAssemblyItemSuccess, (state, action) => {
    const assemblyItemsWithoutDeleted: AssemblyItem[] = state.assemblyItems.filter((item) => item.id !== action.id);

    return {
      ...state,
      assemblyItems: assemblyItemsWithoutDeleted,
    };
  }),
  on(AssembliesActions.saveAssemblySuccess, (state, action) => ({
    ...state,
    selectedAssembly: action.assembly,
  }))
);

export function reducer(state: AssembliesState | undefined, action: Action) {
  return assembliesReducer(state, action);
}
