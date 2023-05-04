import {
  Assembly,
  AssemblyFolder,
  AssemblyItem,
  FolderStatusMode,
  SplitterConfig,
  TopazItem,
} from '@hcworkspace/shared/estimating/custom-assemblies/model';
import { Action, createReducer, on } from '@ngrx/store';

import * as AssembliesActions from './assemblies.actions';

export const ASSEMBLIES_FEATURE_KEY = 'assemblies';

export interface AssembliesState {
  folders: AssemblyFolder[];
  selectedRootFolderId: string;
  assemblyItems: AssemblyItem[];
  selectedAssembly: Assembly;
  error: any;
  saveFolderStatus: string;
  topazItems: TopazItem[];
  isSpinnerVisible: boolean;
  isEditingAssemblyItem: boolean;
  isAssemblyItemsGridUpdated: boolean;
  isSaveAssemblyClicked: boolean;
  isCreatorInitialized: boolean;
  isRootFoldersLoaded: boolean;
  expandedFoldersKeys: string[];
  assemblies: Assembly[];
  assembliesLoaded: boolean;
  splitterConfigurations: SplitterConfig[];
  selectedFolders: { [key: string]: string };
}

export interface AssembliesPartialState {
  readonly [ASSEMBLIES_FEATURE_KEY]: AssembliesState;
}

export const initialState: AssembliesState = {
  folders: [],
  selectedRootFolderId: null,
  assemblyItems: [],
  selectedAssembly: null,
  error: null,
  saveFolderStatus: null,
  topazItems: [],
  isSpinnerVisible: false,
  isEditingAssemblyItem: false,
  isAssemblyItemsGridUpdated: false,
  isSaveAssemblyClicked: false,
  isCreatorInitialized: false,
  isRootFoldersLoaded: false,
  expandedFoldersKeys: [],
  assemblies: [],
  assembliesLoaded: false,
  splitterConfigurations: [getDefaultConfigAssemblies(), getDefaultConfigAssemblyBuilder()],
  selectedFolders: {},
};

function getDefaultConfigAssemblies(): SplitterConfig {
  const defaultAssembliesConfig: SplitterConfig = {
    name: 'Assemblies',
    columns: [
      {
        size: 25,
        minSize: 25,
        rows: [],
      },
      {
        size: 75,
        minSize: 25,
        rows: [],
      },
    ],
  };

  return defaultAssembliesConfig;
}

function getDefaultConfigAssemblyBuilder(): SplitterConfig {
  const defaultAssemblyBuilderConfig: SplitterConfig = {
    name: 'AssemblyBuilder',
    columns: [
      {
        size: 25,
        minSize: 25,
        rows: [],
      },
      {
        size: 75,
        minSize: 25,
        rows: [
          {
            size: 50,
            minSize: 25,
          },
          { size: 50, minSize: 25 },
        ],
      },
    ],
  };

  return defaultAssemblyBuilderConfig;
}

function getChildren(folderId: string, folders: AssemblyFolder[]): AssemblyFolder[] {
  const children = folders.filter((obj) => {
    return obj.parentId === folderId;
  });
  return children;
}

function updateFolderPathChildren(movedFolder: AssemblyFolder, folders: AssemblyFolder[]) {
  const childrenFolders = getChildren(movedFolder.id, folders);
  childrenFolders.forEach((childFolder) => {
    let updatedChildFolder = { ...childFolder };
    let index = folders.findIndex((item) => item.id === childFolder.id);
    updatedChildFolder.path = movedFolder.path + '/' + childFolder.folderName;
    folders.splice(index, 1, updatedChildFolder);
    return updateFolderPathChildren(updatedChildFolder, folders);
  });
}

function updateExpandedFoldersKeys(folderId: string, folders: AssemblyFolder[], oldExpandedFoldersKeys: string[]) {
  const childrenFolders = getChildren(folderId, folders);

  childrenFolders.forEach((childFolder) => {
    let index = oldExpandedFoldersKeys.findIndex((item) => item === childFolder.id);
    if (index > -1) {
      oldExpandedFoldersKeys.splice(index, 1);
    }
    return updateExpandedFoldersKeys(childFolder.id, folders, oldExpandedFoldersKeys);
  });
}

function removeAssemblyById(assemblies: Assembly[], id: string) {
  const index = assemblies.findIndex((assembly) => assembly.id === id);

  if (index > -1) {
    assemblies.splice(index, 1);
  }
  return assemblies;
}

const assembliesReducer = createReducer(
  initialState,
  on(AssembliesActions.createFolderStructureSuccess, (state, action) => {
    return {
      ...state,
      isRootFoldersLoaded: true,
      folders: action.folders,
    };
  }),
  on(AssembliesActions.getRootFoldersSuccess, (state, action) => {
    return {
      ...state,
      isRootFoldersLoaded: true,
      folders: action.folders,
    };
  }),
  on(AssembliesActions.loadFolders, (state) => ({
    ...state,
    isSpinnerVisible: true,
  })),
  on(AssembliesActions.loadFoldersFailure, (state) => ({
    ...state,
    isSpinnerVisible: false,
  })),
  on(AssembliesActions.loadFoldersSuccess, (state, action) => {
    //Take latest folders information from the service
    //Concat new data (if any) to existing state data
    //If no new data, return the current state data
    //Map based on id to exclude duplicate folders
    //Set unique folders into state
    if (action.folders.length === 0) {
      return {
        ...state,
        isSpinnerVisible: false,
      };
    } else {
      const allFolders = action.folders.concat(state.folders);
      const uniqueFolders = [...new Map(allFolders.map((folder) => [folder.id, folder])).values()];
      return {
        ...state,
        isSpinnerVisible: false,
        folders: [...uniqueFolders],
      };
    }
  }),
  on(AssembliesActions.createFolder, (state) => ({
    ...state,
    saveFolderStatus: FolderStatusMode.None,
    error: null,
    isSpinnerVisible: true,
  })),
  on(AssembliesActions.createFolderSuccess, (state, action) => ({
    ...state,
    folders: [action.newFolder, ...state.folders],
    error: null,
    saveFolderStatus: FolderStatusMode.Done,
    isSpinnerVisible: false,
  })),
  on(AssembliesActions.createFolderFailure, (state, action) => ({
    ...state,
    error: action.error,
    saveFolderStatus: FolderStatusMode.Pending,
    isSpinnerVisible: false,
  })),
  on(AssembliesActions.editFolder, (state) => ({
    ...state,
    saveFolderStatus: FolderStatusMode.None,
    error: null,
    isSpinnerVisible: true,
  })),
  on(AssembliesActions.editFolderSuccess, (state, action) => ({
    ...state,
    folders: state.folders.map((item) => (item.id === action.editedFolder.id ? action.editedFolder : item)),
    error: null,
    saveFolderStatus: FolderStatusMode.Done,
    isSpinnerVisible: false,
  })),
  on(AssembliesActions.editFolderFailure, (state, action) => ({
    ...state,
    error: action.error,
    saveFolderStatus: FolderStatusMode.Pending,
    isSpinnerVisible: false,
  })),
  on(AssembliesActions.moveFolder, (state, action) => ({
    ...state,
    isSpinnerVisible: true,
  })),
  on(AssembliesActions.moveFolderSuccess, (state, action) => {
    const updatedFolders = state.folders.map((folder) =>
      folder.id === action.movedFolder.id
        ? { ...folder, parentId: action.movedFolder.parentId, path: action.movedFolder.path }
        : folder
    );
    updateFolderPathChildren(action.movedFolder, updatedFolders);
    let selectedFolders = { ...state.selectedFolders };
    selectedFolders[state.selectedRootFolderId] = action.movedFolder.id;

    return {
      ...state,
      folders: updatedFolders,
      selectedFolders: selectedFolders,
      isSpinnerVisible: false,
    };
  }),
  on(AssembliesActions.moveFolderFailure, (state, action) => ({
    ...state,
    isSpinnerVisible: false,
  })),
  on(AssembliesActions.resetError, (state) => ({
    ...state,
    error: null,
    saveFolderStatus: FolderStatusMode.None,
  })),
  on(AssembliesActions.loadAssemblyItems, (state) => ({
    ...state,
    assemblyItems: [],
    topazItems: [],
    isSpinnerVisible: true,
  })),
  on(AssembliesActions.loadAssemblyItemsSuccess, (state) => ({
    ...state,
    isSpinnerVisible: false,
    isCreatorInitialized: true,
  })),
  on(AssembliesActions.loadAssemblyItemsFailure, (state) => ({
    ...state,
    isSpinnerVisible: false,
  })),
  on(AssembliesActions.createAssembly, (state) => ({
    ...state,
    assemblyItems: [],
    topazItems: [],
    selectedAssembly: null,
  })),
  on(AssembliesActions.createAssemblySuccess, (state) => ({
    ...state,
    isCreatorInitialized: true,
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
    let currentSelectedFolders = { ...state.selectedFolders };
    delete currentSelectedFolders[state.selectedRootFolderId];

    return {
      ...state,
      folders: [...stateFolders],
      selectedFolders: currentSelectedFolders,
      selectedAssembly: null,
    };
  }),
  on(AssembliesActions.selectFolder, (state, action) => {
    let selectedFolders = { ...state.selectedFolders };
    selectedFolders[action.rootFolderId] = action.selectedFolder.id;

    return {
      ...state,
      selectedFolders,
    };
  }),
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
  on(AssembliesActions.addTopazItem, (state, action) => {
    const allTopazItems: TopazItem[] = [...action.topazItems, ...state.topazItems];
    const uniqueTopazItems = [...new Map(allTopazItems.map((item) => [item.id, item])).values()];
    return {
      ...state,
      topazItems: [...uniqueTopazItems],
    };
  }),
  on(AssembliesActions.addAssemblyItem, (state, action) => ({
    ...state,
    assemblyItems: [action.assemblyItem, ...state.assemblyItems],
  })),
  on(AssembliesActions.updateAssemblyItem, (state, action) => {
    const updatedItems = state.assemblyItems.map((item) =>
      item.id === action.id ? { ...item, quantity: action.quantity } : item
    );
    return {
      ...state,
      assemblyItems: updatedItems,
    };
  }),
  on(AssembliesActions.updateAssemblyItems, (state, action) => {
    let isEditingAssemblyItems;

    //isEditingAssemblyItems has to stay true when save assembly was not yet clicked and the grid can be still edited
    if(!state.isSaveAssemblyClicked && state.isEditingAssemblyItem){
      isEditingAssemblyItems = true;
    } else {
      isEditingAssemblyItems = false;
    }
    return {
      ...state,
      assemblyItems: action.assemblyItems,
      isEditingAssemblyItem: isEditingAssemblyItems,
    };
  }),
  on(AssembliesActions.saveAssemblySuccess, (state, action) => {
    let currentAssemblies = [...state.assemblies];
    currentAssemblies = removeAssemblyById(currentAssemblies, action.assembly.id);

    currentAssemblies = [action.assembly, ...currentAssemblies];

    return {
      ...state,
      selectedAssembly: action.assembly,
      assemblies: currentAssemblies,
      isSpinnerVisible: false,
      isAssemblyItemsGridUpdated: false,
      isSaveAssemblyClicked: false,
    };
  }),
  on(AssembliesActions.saveAssembly, (state, action) => ({
    ...state,
    isSpinnerVisible: true,
  })),
  on(AssembliesActions.saveAssemblyFailure, (state, action) => ({
    ...state,
    isSpinnerVisible: false,
  })),
  on(AssembliesActions.moveAssembly, (state, action) => ({
    ...state,
    isSpinnerVisible: true,
  })),
  on(AssembliesActions.moveAssemblySuccess, (state, action) => {
    let currentAssemblies = [...state.assemblies];
    currentAssemblies = removeAssemblyById(currentAssemblies, action.assemblyId);

    return {
      ...state,
      isSpinnerVisible: false,
      //destination folder for the selected dragged assembly will not be opened, selection is cancelled
      selectedAssembly: null,
      assemblies: currentAssemblies,
    };
  }),
  on(AssembliesActions.moveAssemblyFailure, (state, action) => ({
    ...state,
    isSpinnerVisible: false,
  })),
  on(AssembliesActions.clearInMemoryDatabase, (state) => ({
    ...state,
    isCreatorInitialized: false,
  })),

  on(AssembliesActions.addExpandedFolderKey, (state, action) => {
    return {
      ...state,
      expandedFoldersKeys: [action.folderKey, ...state.expandedFoldersKeys],
      isSpinnerVisible: true,
    };
  }),

  on(AssembliesActions.removeExpandedFolderKey, (state, action) => {
    const index = state.expandedFoldersKeys.findIndex((key) => key === action.folderKey);
    const oldExpandedFoldersKeys = [...state.expandedFoldersKeys];
    oldExpandedFoldersKeys.splice(index, 1);
    updateExpandedFoldersKeys(action.folderKey, state.folders, oldExpandedFoldersKeys);

    return {
      ...state,
      expandedFoldersKeys: oldExpandedFoldersKeys,
    };
  }),
  on(AssembliesActions.loadAssemblies, (state, action) => ({
    ...state,
    isSpinnerVisible: true,
    assembliesLoaded: false,
  })),
  on(AssembliesActions.loadAssembliesSuccess, (state, action) => ({
    ...state,
    assemblies: action.assemblies,
    isSpinnerVisible: false,
    assembliesLoaded: true,
  })),
  on(AssembliesActions.loadAssembliesFailure, (state, action) => ({
    ...state,
    assemblies: [],
    isSpinnerVisible: false,
    error: action.error,
  })),
  on(AssembliesActions.deleteAssembly, (state) => ({
    ...state,
    isSpinnerVisible: true,
  })),
  on(AssembliesActions.deleteAssemblySuccess, (state, action) => {
    let currentAssemblies = [...state.assemblies];
    const index = state.assemblies.findIndex((assembly) => assembly.id === action.assemblyId);

    if (index > -1) {
      currentAssemblies.splice(index, 1);
    }
    return {
      ...state,
      selectedAssembly: null,
      isSpinnerVisible: false,
      assemblies: currentAssemblies,
    };
  }),
  on(AssembliesActions.deleteAssemblyFailure, (state) => ({
    ...state,
    isSpinnerVisible: false,
  })),
  on(AssembliesActions.setRootFolderId, (state, action) => ({
    ...state,
    selectedRootFolderId: action.folderId,
    assemblies: [],
    selectedAssembly: null,
  })),
  on(AssembliesActions.duplicateAssemblySuccess, (state, action) => {
    let currentAssemblies = [...state.assemblies];

    currentAssemblies = [action.assembly, ...currentAssemblies];

    return {
      ...state,
      selectedAssembly: action.assembly,
      assemblies: currentAssemblies,
      isSpinnerVisible: false,
    };
  }),
  on(AssembliesActions.duplicateAssembly, (state) => ({
    ...state,
    isSpinnerVisible: true,
  })),
  on(AssembliesActions.duplicateAssemblyFailure, (state) => ({
    ...state,
    isSpinnerVisible: false,
  })),
  on(AssembliesActions.setIsEditingAssemblyItem, (state, action) => ({
    ...state,
    isEditingAssemblyItem: action.isEditingAssemblyItem,
  })),
  on(AssembliesActions.setIsAssemblyItemsGridUpdated, (state, action) => ({
    ...state,
    isAssemblyItemsGridUpdated: action.isAssemblyItemsGridUpdated,
  })),
  on(AssembliesActions.setIsSaveAssemblyClicked, (state, action) => ({
    ...state,
    isSaveAssemblyClicked: action.isSaveAssemblyClicked,
  })),
  on(AssembliesActions.saveSplitterConfiguration, (state, action) => {
    const splitterConfigurations: SplitterConfig[] = state.splitterConfigurations.map((item) =>
      item.name === action.config.name ? action.config : item
    );
    return {
      ...state,
      splitterConfigurations,
    };
  })
);

export function reducer(state: AssembliesState | undefined, action: Action) {
  return assembliesReducer(state, action);
}
