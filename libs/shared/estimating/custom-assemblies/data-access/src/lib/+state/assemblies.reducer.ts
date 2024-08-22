import {
  Assembly,
  AssemblyItemUi,
  ContentList,
  ListCategories,
  ListStatusMode,
  SplitterConfig,
} from '@hcworkspace/shared/estimating/custom-assemblies/model';
import { Action, createReducer, on } from '@ngrx/store';

import * as AssembliesActions from './assemblies.actions';

export const ASSEMBLIES_FEATURE_KEY = 'assemblies'; 

export interface AssembliesState {
  lists: ContentList[];
  selectedCategories: ListCategories;
  assemblyItems: AssemblyItemUi[]; // store assembly items (no matter the source) for the selected assembly
  trackingAssemblyItems: AssemblyItemUi[]; // copy of the original items that is used to track changes
  selectedAssembly: Assembly;
  error: any;
  saveListStatus: string;
  isSpinnerVisible: boolean;
  expandedListsKeys: string[];
  assemblies: Assembly[];
  assembliesLoaded: boolean;
  splitterConfigurations: SplitterConfig[];
  selectedList: ContentList;
}

export interface AssembliesPartialState {
  readonly [ASSEMBLIES_FEATURE_KEY]: AssembliesState;
}

export const initialState: AssembliesState = {
  lists: [],
  selectedCategories: null,
  selectedList: null,
  assemblyItems: [],
  trackingAssemblyItems: [],
  selectedAssembly: null,
  error: null,
  saveListStatus: null,
  isSpinnerVisible: false,
  expandedListsKeys: [],
  assemblies: [],
  assembliesLoaded: false,
  splitterConfigurations: [getDefaultConfigAssemblies(), getDefaultConfigAssemblyBuilder()],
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
        size: 29, 
        minSize: 29,
        rows: [],
      },
      {
        size: 71, 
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

function getChildren(listId: string, lists: ContentList[]): ContentList[] {
  const children = lists.filter((obj) => {
    return obj.parentId === listId;
  });
  return children;
}

function updateExpandedListsKeys(listId: string, lists: ContentList[], oldExpandedListsKeys: string[]) {
  const childrenLists = getChildren(listId, lists);

  childrenLists.forEach((childList) => {
    let index = oldExpandedListsKeys.findIndex((item) => item === childList.id);
    if (index > -1) {
      oldExpandedListsKeys.splice(index, 1);
    }
    return updateExpandedListsKeys(childList.id, lists, oldExpandedListsKeys);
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
  on(AssembliesActions.setSelectedCategories, (state, action) => {
    return {
      ...state,
      selectedCategories: action.categories
    }
  }),
  on(AssembliesActions.loadLists, (state) => ({
    ...state,
    isSpinnerVisible: true,
  })),
  on(AssembliesActions.loadListsFailure, (state) => ({
    ...state,
    isSpinnerVisible: false,
  })),
  on(AssembliesActions.loadListsSuccess, (state, action) => {
    //Take latest lists information from the service
    //Concat new data (if any) to existing state data
    //If no new data, return the current state data
    //Map based on id to exclude duplicate lists
    //Set unique lists into state
    if (action.lists.length === 0) {
      return {
        ...state,
        isSpinnerVisible: false,
      };
    } else {
      const allLists = action.lists.concat(state.lists);
      const uniqueLists = [...new Map(allLists.map((list) => [list.id, list])).values()];
      return {
        ...state,
        isSpinnerVisible: false,
        lists: [...uniqueLists],
      };
    }
  }),
  on(AssembliesActions.resetError, (state) => ({
    ...state,
    error: null,
    saveListStatus: ListStatusMode.None,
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
  on(AssembliesActions.selectList, (state, action) => {
    return {
      ...state,
      selectedList: action.selectedList,
      selectedAssembly: null // Reset selected assembly when the list has changed
    };
  }),
  on(AssembliesActions.selectAssembly, (state, action) => ({
    ...state,
    selectedAssembly: action.assembly,
  })),
  on(AssembliesActions.deleteAssemblyItem, (state, action) => {
    const assemblyItemsWithoutDeleted: AssemblyItemUi[] = state.assemblyItems.filter((item) => item.id !== action.id);

    return {
      ...state,
      assemblyItems: assemblyItemsWithoutDeleted,
    };
  }),
  on(AssembliesActions.searchForItemsFailure, (state) => {
    return {
      ...state,
      isSpinnerVisible: false,
    };
  }),
  on(AssembliesActions.addAssemblyItem, (state, action) => ({
    ...state,
    assemblyItems: [action.assemblyItem, ...state.assemblyItems],
  })),
  on(AssembliesActions.addAssemblyItems, (state, action) => ({
    ...state,
    assemblyItems: [...action.assemblyItems],
    trackingAssemblyItems: [...action.assemblyItems],
  })),
  on(AssembliesActions.updateAssemblyItem, (state, action) => {
    const updatedItems = state.assemblyItems.map((item) =>
      item.id === action.assemblyItemUpdate.id ? 
    { ...item,
      calculationBase: action.assemblyItemUpdate.calculationBase,
      quantity: action.assemblyItemUpdate.quantity,
      frequency: action.assemblyItemUpdate.frequency } : item
    );
    return {
      ...state,
      assemblyItems: updatedItems,
    };
  }),
  on(
    AssembliesActions.saveAssemblyEditAssemblySucces,
    AssembliesActions.saveAssemblyEditAssemblySuccessItemsFailure,
    (state, action) => {
      let currentAssemblies = [...state.assemblies];
      currentAssemblies = removeAssemblyById(currentAssemblies, action.assembly.id);
      currentAssemblies = [action.assembly, ...currentAssemblies];

      return {
        ...state,
        selectedAssembly: action.assembly,
        assemblies: currentAssemblies,
        isSpinnerVisible: false,
      };
    }
  ),
  on(AssembliesActions.saveAssemblyItemsSuccessEditAssemblyFailure, (state, action) => {
    let currentAssemblyItems = [...state.assemblyItems];
    if (action.itemsResponse.createdItems) {
      action.itemsResponse.createdItems.forEach((responseItem) => {
        currentAssemblyItems[responseItem.index] = {
          ...currentAssemblyItems[responseItem.index],
          id: responseItem.itemId,
        };
      });
    }
    return {
      ...state,
      assemblyItems: currentAssemblyItems,
      trackingAssemblyItems: currentAssemblyItems, //Reset tracking assembly items
      isSpinnerVisible: false,
    };
  }),
  on(
    AssembliesActions.saveAssembly,
    AssembliesActions.saveNewAssembly,
    (state) => ({
      ...state,
      isSpinnerVisible: true,
    })),
  on(AssembliesActions.saveAssemblyFailure, (state) => ({
    ...state,
    isSpinnerVisible: false,
  })),
  on(AssembliesActions.saveAssemblySuccess, (state, action) => {
    // Save both assembly and assembly items
    let currentAssemblies = [...state.assemblies];
    currentAssemblies = removeAssemblyById(currentAssemblies, action.assembly.id);
    currentAssemblies = [action.assembly, ...currentAssemblies];

    let currentAssemblyItems = [...state.assemblyItems];
    if (action.itemsResponse.createdItems) {
      action.itemsResponse.createdItems.forEach((responseItem) => {
        currentAssemblyItems[responseItem.index] = {
          ...currentAssemblyItems[responseItem.index],
          id: responseItem.itemId,
        };
      });
    }
    return {
      ...state,
      selectedAssembly: action.assembly,
      assemblies: currentAssemblies,
      assemblyItems: currentAssemblyItems,
      trackingAssemblyItems: currentAssemblyItems, // Reset tracking assembly items
      isSpinnerVisible: false,
    };
  }),
  on(AssembliesActions.moveAssembly, (state) => ({
    ...state,
    isSpinnerVisible: true,
  })),
  on(AssembliesActions.moveAssemblySuccess, (state, action) => {
    let currentAssemblies = [...state.assemblies];
    currentAssemblies = removeAssemblyById(currentAssemblies, action.assemblyId);

    return {
      ...state,
      isSpinnerVisible: false,
      //destination list for the selected dragged assembly will not be opened, selection is cancelled
      selectedAssembly: null,
      assemblies: currentAssemblies,
    };
  }),
  on(AssembliesActions.moveAssemblyFailure, (state, action) => ({
    ...state,
    isSpinnerVisible: false,
  })),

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
