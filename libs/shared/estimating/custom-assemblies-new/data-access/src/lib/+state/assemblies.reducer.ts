import {
  Assembly,
  AssemblyItemUi,
  ContentList,
  ListCategories,
  ListStatusMode,
  SplitterConfig,
} from '@hcworkspace/shared/estimating/custom-assemblies-new/model';
import { Action, createReducer, on } from '@ngrx/store';

import * as AssembliesActions from './assemblies.actions';

export const ASSEMBLIES_FEATURE_KEY = 'assemblies_new'; // TODO replace with assemblies after flag removal

export interface AssembliesState {
  lists: ContentList[];
  selectedCategories: ListCategories;
  assemblyItems: AssemblyItemUi[]; // store assembly items (no matter the source) for the selected assembly
  trackingAssemblyItems: AssemblyItemUi[]; // copy of the original items that is used to track changes
  selectedAssembly: Assembly;
  error: any;
  saveListStatus: string;
  isSpinnerVisible: boolean;
  isEditingAssemblyItem: boolean;
  isSavingAssembly: boolean;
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
  isEditingAssemblyItem: false,
  isSavingAssembly: false,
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
  on(AssembliesActions.createList, (state) => ({
    ...state,
    saveListStatus: ListStatusMode.None,
    error: null,
    isSpinnerVisible: true,
  })),
  on(AssembliesActions.createListSuccess, (state, action) => {
    const existingLists = state.lists.map((list) => {
      if (list.id === action.newList.parentId) {
        return {
          ...list,
          hasChildren: true,
        };
      }
      return list;
    });
    existingLists.push(action.newList);
    return {
      ...state,
      lists: existingLists,
      error: null,
      saveListStatus: ListStatusMode.Done,
      isSpinnerVisible: false,
    };
  }),
  on(AssembliesActions.createListFailure, (state, action) => ({
    ...state,
    error: action.error,
    saveListStatus: ListStatusMode.Pending,
    isSpinnerVisible: false,
  })),
  on(AssembliesActions.renameList, (state) => ({
    ...state,
    saveListStatus: ListStatusMode.None,
    error: null,
    isSpinnerVisible: true,
  })),
  on(AssembliesActions.renameListSuccess, (state, action) => ({
    ...state,
    lists: state.lists.map((list) => {
      if (list.id === action.editedListId) {
        return {
          ...list,
          description: action.newListDescription,
        };
      }
      return list;
    }),
    selectedList: { ...state.selectedList, description: action.newListDescription},
    error: null,
    saveListStatus: ListStatusMode.Done,
    isSpinnerVisible: false,
  })),
  on(AssembliesActions.renameListFailure, (state, action) => ({
    ...state,
    error: action.error,
    saveListStatus: ListStatusMode.Pending,
    isSpinnerVisible: false,
  })),
  on(AssembliesActions.moveList, (state, action) => ({
    ...state,
    isSpinnerVisible: true,
  })),
  on(AssembliesActions.moveListSuccess, (state, action) => {
    let updatedLists = state.lists.map((list) => {
      if (list.id === action.listId) {
        return {
          ...list,
          parentId: action.newParentId,
        };
      }
      if (list.id === action.newParentId) {
        return {
          ...list,
          hasChildren: true,
        };
      }
      return list;
    });

    const index = state.lists.findIndex((list) => list.id === action.listId);

    return {
      ...state,
      lists: updatedLists,
      isSpinnerVisible: false,
      selectedList: updatedLists[index],
    };
  }),
  on(AssembliesActions.moveListFailure, (state, action) => ({
    ...state,
    isSpinnerVisible: false,
  })),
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
  on(AssembliesActions.deleteListSuccess, (state, action) => {
    let deletedLists = new Array<string>();
    //stores delete list from UI. in this list will also add all its children(they must be deleted too)
    deletedLists.push(action.listId);

    let remainingLists = [...state.lists];

    while (deletedLists.length > 0) {
      //temp list of list that are children of any list that must be deleted
      const toBeDeleted = new Array<string>();
      for (let i = 0; i < remainingLists.length; i++) {
        const item = remainingLists[i];

        if (deletedLists.find((listId) => listId === item.id)) {
          remainingLists.splice(i, 1);
          i--;
        } else if (deletedLists.find((listId) => listId === item.parentId)) {
          toBeDeleted.push(item.id);
          remainingLists.splice(i, 1);
          i--;
        }
      }
      deletedLists = toBeDeleted;
    }

    // If the parent of the deleted list doesn't have other children, set hasChildren to false
    const deletedList = state.lists.find((list) => list.id === action.listId);
    if (deletedList) {
      const parentHasOtherChildren = remainingLists.find((list) => list.parentId === deletedList.parentId);
      if (!parentHasOtherChildren) {
        const parentIndex = remainingLists.findIndex((list) => list.id === deletedList.parentId);

        if (parentIndex > -1) {
          remainingLists = remainingLists.map((list) => {
            if (list.id === deletedList.parentId) {
              return {
                ...list,
                hasChildren: false,
              };
            }
            return list;
          });
        }
      }
    }

    return {
      ...state,
      lists: [...remainingLists],
      selectedAssembly: null,
      selectedList: undefined
    };
  }),
  on(AssembliesActions.selectList, (state, action) => {
    return {
      ...state,
      selectedList: action.selectedList,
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
      item.id === action.id ? { ...item, quantity: action.quantity } : item
    );
    return {
      ...state,
      assemblyItems: updatedItems,
    };
  }),
  on(AssembliesActions.updateAssemblyItems, (state, action) => {
    //the edit of one or multiple assembly items is finalized only when save assembly button is clicked
    const isEditingAssemblyItems = !state.isSavingAssembly && state.isEditingAssemblyItem;

    return {
      ...state,
      assemblyItems: action.assemblyItems,
      isEditingAssemblyItem: isEditingAssemblyItems,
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
        isSavingAssembly: false,
      };
    }
  ),
  on(AssembliesActions.saveAssemblyItemsSuccessEditAssemblyFailure, (state, action) => {
    let currentAssemblyItems = [...state.assemblyItems];
    if (action.itemsResponse.createdItems) { //TODO - do we need this if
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
      isSavingAssembly: false,
    };
  }),
  on(AssembliesActions.saveAssembly, (state) => ({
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
    if (action.itemsResponse.createdItems) { //TODO - do we need this if ?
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
      isSavingAssembly: false,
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

  on(AssembliesActions.addExpandedListKey, (state, action) => {
    return {
      ...state,
      expandedListsKeys: [action.listKey, ...state.expandedListsKeys],
      isSpinnerVisible: true,
    };
  }),

  on(AssembliesActions.removeExpandedListKey, (state, action) => {
    const index = state.expandedListsKeys.findIndex((key) => key === action.listKey);
    const oldExpandedListsKeys = [...state.expandedListsKeys];
    oldExpandedListsKeys.splice(index, 1);
    updateExpandedListsKeys(action.listKey, state.lists, oldExpandedListsKeys);

    return {
      ...state,
      expandedListsKeys: oldExpandedListsKeys,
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
  on(AssembliesActions.setIsSavingAssembly, (state, action) => ({
    ...state,
    isSavingAssembly: action.isSavingAssembly,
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
