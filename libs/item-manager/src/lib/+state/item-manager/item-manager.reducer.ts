import {ActiveArea} from '../../models/active-area';
import {TakeoffList} from '../../models/takeoff-list.model';
import {ItemManagerObject} from './../../models/item-manager.model';
import {
  addTakeoffListSuccess,
  editFolderSuccess,
  ItemManagerActionsUnion,
  loadFolderSuccess,
  loadTakeoffListsSuccess,
  saveFolderSuccess, setActiveArea, setSelectedItem
} from './item-manager.actions';

export const ITEMMANAGER_FEATURE_KEY = 'itemManager';

export interface ItemManagerState  //get response object
{
  id: string;
  name: string;
  sortOrder: number;
  parentFolders: ItemManagerObject[]; //need id, name
  isItemList: boolean;
  //partList: PartViewModel[];
  childFolders: ItemManagerObject[];
  takeoffLists: ItemManagerObject[];
  activeArea: ActiveArea | null;
  selectedItemId: string;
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
  // partList: PartViewModel[];
  childFolders:[],
  takeoffLists: [],
  activeArea: null,
  selectedItemId: null
};

export function itemManagerReducer(state: ItemManagerState = initialState, action: ItemManagerActionsUnion): ItemManagerState {
  switch (action.type) {

    case loadFolderSuccess.type: {
      state = {
        ...state,
        id: action.payload.id,
        name: action.payload.name,
        childFolders: [...action.payload.childFolders],
        parentFolders: [...action.payload.parentFolders]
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

    case loadTakeoffListsSuccess.type: {
      state = {
          ...state,
          takeoffLists: [...action.payload]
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

    case addTakeoffListSuccess.type: {
      state = {
        ...state,
        takeoffLists: [...state.takeoffLists, action.payload],
      };
      break;
    }
  }
  return state;
}
