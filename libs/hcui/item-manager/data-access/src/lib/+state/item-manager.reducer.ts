import { CreateCustomItemModel } from '../models/create-custom-item.model';
import { TakeoffList } from '../models/takeoff-list.model';
import {ItemManagerObject, PartViewModel, BreadCrumb} from '../models/item-manager.model';
import {
  addTakeoffListSuccess,
  editFolderSuccess,
  ItemManagerActionsUnion,
  loadFolderSuccess,
  loadTakeoffListsSuccess,
  saveFolderSuccess,
  setActiveArea,
  setSelectedItem,
  loadItemListSuccess,
  setSelectedItemFilter,
  setBreadCrumbs,
  setHeader,
  openCreateCustomItemModal,
  closeCreateCustomItemModal,
  updateCreateItemFormState,
  deleteFolderSuccess
} from './item-manager.actions';
import { ActiveArea } from '../models/active-area';

export const ITEMMANAGER_FEATURE_KEY = 'itemManager';

export interface ItemManagerState  //get response object
{
  id: string;
  name: string;
  sortOrder: number;
  parentFolders: ItemManagerObject[]; //need id, name
  isItemList: boolean;
  partList: PartViewModel[];
  partFilters: string[];
  selectedFilter: string;
  childFolders: ItemManagerObject[];
  takeoffLists: ItemManagerObject[];
  activeArea: ActiveArea | null;
  selectedItemId: string;
  breadCrumbs: BreadCrumb[];
  header: string;
  takeoffListsLoaded: boolean;
  createCustomItemModalOpen: boolean
  createCustomItemFormState: CreateCustomItemFormStateList[]
}
export interface CreateCustomItemFormStateList {
  itemListId: string,
  formState: CreateCustomItemModel
}

export interface ItemManagerPartialState {
  readonly [ITEMMANAGER_FEATURE_KEY]: ItemManagerState;
}

export const initialState: ItemManagerState = {
  id: null,
  name: null,
  sortOrder: 0,
  parentFolders: [], //need id, name
  isItemList: false,
  partList: [],
  partFilters: [],
  selectedFilter: null,
  childFolders:[],
  takeoffLists: [],
  activeArea: null,
  selectedItemId: null,
  breadCrumbs: null,
  header: null,
  takeoffListsLoaded: false,
  createCustomItemModalOpen: false,
  createCustomItemFormState: []
};

export function itemManagerReducer(state: ItemManagerState = initialState, action: ItemManagerActionsUnion): ItemManagerState {
  switch (action.type) {

    case loadFolderSuccess.type: {
      state = {
        ...state,
        id: action.payload.id,
        name: action.payload.name,
        childFolders: [...action.payload.childFolders],
        parentFolders: [...action.payload.parentFolders],
        partFilters: [],
        selectedFilter: null,
        activeArea: null,
        partList: [],
        isItemList: action.payload.isItemList
      };
      break;
    }

    case saveFolderSuccess.type: {
      state = {
        ...state,
        childFolders: [...state.childFolders, action.payload]
      };
      break;
    }

    case editFolderSuccess.type: {
      state = {
        ...state,
        childFolders: [...state.childFolders.filter(f => f.id !== action.payload.id), action.payload]
      };
      break;
    }

    case deleteFolderSuccess.type: {
      state = {
        ...state,
        childFolders: [...state.childFolders.filter(f => f.id !== action.payload)],
        selectedItemId: null
      };
      break;
    }

    case loadItemListSuccess.type: {

      //Mocky McMockFace
      let mockFilters = ['Copper', 'Cast Iron', 'Carbon Steel'];
      let selectedFilter = 'Copper';

      state = {
          ...state,
          id: action.payload.id,
          name: action.payload.name,
          childFolders: [...action.payload.childFolders],
          parentFolders: [...action.payload.parentFolders],
          partFilters: action.payload.childFolders.map(x => x.name),
          selectedFilter: (action.payload.childFolders && action.payload.childFolders.length > 0) ? action.payload.childFolders[0].name : "",
          partList: [...action.payload.partList],
          isItemList: action.payload.isItemList
      };
      break;
    }

    case setSelectedItemFilter.type: {
      state = {
        ...state,
        selectedFilter: action.payload
      };
      break;
    }

    case loadTakeoffListsSuccess.type: {
      state = {
          ...state,
          takeoffLists: [...action.payload],
          takeoffListsLoaded: true
      };
      break;
    }

    case setActiveArea.type: {
      state = {
        ...state,
        activeArea: action.payload,
        selectedItemId: null
      };
      break;
    }

    case setSelectedItem.type: {
      state = {
        ...state,
        selectedItemId: action.payload
      };
      break;
    }

    case setBreadCrumbs.type: {
      state = {
        ...state,
        breadCrumbs: action.payload
      };
      break;
    }

    case setHeader.type: {
      state = {
        ...state,
        header: action.payload
      };
      break;
    }

    case addTakeoffListSuccess.type: {
      state = {
        ...state,
        takeoffLists: [...state.takeoffLists, action.payload],
      };
      break;
    }

    case openCreateCustomItemModal.type: {
      state = {
        ...state,
        createCustomItemModalOpen: true
      };
      break;
    }

    case closeCreateCustomItemModal.type: {
      state = {
        ...state,
        createCustomItemModalOpen: false
      };
      break;
    }

    case updateCreateItemFormState.type: {
      const xcluded = state.createCustomItemFormState.filter(x => x.itemListId !== action.payload.itemList);
      state = {
        ...state,
        createCustomItemFormState: [...xcluded, { itemListId: action.payload.itemList, formState: action.payload.form } ]
      }
    }
  }
  return state;
}
