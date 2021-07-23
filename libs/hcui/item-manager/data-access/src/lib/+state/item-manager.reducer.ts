import { CustomItemFormModel } from '../models/custom-item-form.model';
import { ItemManagerObject, PartViewModel, BreadCrumb } from '../models/item-manager.model';
import {
  addFavoriteListSuccess,
  editFolderSuccess,
  ItemManagerActionsUnion,
  loadFolderSuccess,
  loadFavoriteListsSuccess,
  saveFolderSuccess,
  setActiveArea,
  setSelectedItem,
  loadItemListSuccess,
  setBreadCrumbs,
  setToolbarItems,
  setHeader,
  openCreateCustomItemModal,
  closeCreateCustomItemModal,
  updateCreateItemFormState,
  deleteFolderSuccess,
  createCustomItemSuccess,
  loadMaterialsListSuccess,
  loadItemTypesListSuccess,
  loadManufacturersListSuccess,
  getItemListPartsSuccess,
  deleteCustomItemSuccess,
  resetFolderState,
  editCustomItemSuccess,
  addFavoriteListItemSuccess,
  loadFavoriteSuccess,
  deleteFavoriteListSuccess,
  clearSelectedFavorite,
  saveSeedDataSuccess,
  saveSeedDataFailed,
  setIsFavoriteDataLoaded,
  deleteFavoriteItemSuccess

} from './item-manager.actions';
import { ActiveArea } from '../models/active-area';
import { FavoriteViewModel } from '@hcworkspace/data-models/estimate-models';

export const ITEMMANAGER_FEATURE_KEY = 'itemManager';

export interface ItemManagerState  //get response object
{
  id: string;
  name: string;
  sortOrder: number;
  parentFolders: ItemManagerObject[]; //need id, name
  isItemList: boolean;
  partList: PartViewModel[];
  itemListPartsLoaded: boolean;
  itemListLoaded: boolean;
  childFolders: ItemManagerObject[];
  favoriteLists: FavoriteViewModel[];
  selectedFavorite: FavoriteViewModel;
  // getItemListGridLoaded: boolean;
  activeArea: ActiveArea | null;
  selectedItemId: string;
  breadCrumbs: BreadCrumb[];
  toolbarItems: any[];
  header: string;
  favoriteListsLoaded: boolean;
  createCustomItemModalOpen: boolean
  createCustomItemFormState: CreateCustomItemFormStateList[]
  materialsList: string[];
  itemTypesList: string[];
  manufacturersList: string[];
}
export interface CreateCustomItemFormStateList {
  itemListId: string,
  formState: CustomItemFormModel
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
  itemListPartsLoaded: false,
  itemListLoaded: false,
  childFolders:[],
  favoriteLists: [],
  selectedFavorite: null,
  activeArea: null,
  selectedItemId: null,
  breadCrumbs: null,
  toolbarItems: null,
  header: null,
  favoriteListsLoaded: false,
  createCustomItemModalOpen: false,
  createCustomItemFormState: [],
  materialsList: [],
  itemTypesList: [],
  manufacturersList: []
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
      state = {
          ...state,
          id: action.payload.id,
          name: action.payload.name,
          childFolders: [],
          parentFolders: [...action.payload.parentFolders],
          isItemList: action.payload.isItemList,
          itemListLoaded: true
      };
      break;
    }

    case loadFavoriteListsSuccess.type: {
      state = {
          ...state,
          favoriteLists: [...action.payload],
          favoriteListsLoaded: true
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

    case setToolbarItems.type: {
      state = {
        ...state,
        toolbarItems: action.payload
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

    case addFavoriteListSuccess.type: {
      state = {
        ...state,
        favoriteLists: [...state.favoriteLists.filter(t => t.id !== action.payload.id), action.payload]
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
      const excluded = state.createCustomItemFormState.filter(x => x.itemListId !== action.payload.itemList);
      state = {
        ...state,
        createCustomItemFormState: [...excluded, { itemListId: action.payload.itemList, formState: action.payload.form } ]
      }
      break;
    }

    case createCustomItemSuccess.type: {
      const addMaterialToList = action.payload.material && action.payload.material.trim() !== "" && !state.materialsList.includes(action.payload.material);
      const addItemTypeToList = action.payload.itemType && action.payload.itemType.trim() !== ""  && !state.itemTypesList.includes(action.payload.itemType);
      const addManufacturerToList = action.payload.manufacturer && action.payload.manufacturer.trim() !== ""  && !state.manufacturersList.includes(action.payload.manufacturer);

      state = {
        ...state,
        partList: [action.payload, ...state.partList],
        materialsList: addMaterialToList ? [action.payload.material, ...state.materialsList ].sort() : [ ...state.materialsList],
        itemTypesList: addItemTypeToList ? [action.payload.itemType, ...state.itemTypesList ].sort() : [ ...state.itemTypesList],
        manufacturersList: addManufacturerToList ? [action.payload.manufacturer, ...state.manufacturersList ].sort() : [ ...state.manufacturersList]
      };
      break;
    }

    case editCustomItemSuccess.type: {
      const customItemIndex = state.partList.findIndex(x => x.id === action.payload.id);

      const updatedPartList = [...state.partList];
      updatedPartList[customItemIndex] = action.payload;

      const addMaterialToList = action.payload.material && action.payload.material.trim() !== "" && !state.materialsList.includes(action.payload.material);
      const addItemTypeToList = action.payload.itemType && action.payload.itemType.trim() !== ""  && !state.itemTypesList.includes(action.payload.itemType);
      const addManufacturerToList = action.payload.manufacturer && action.payload.manufacturer.trim() !== ""  && !state.manufacturersList.includes(action.payload.manufacturer);

      state = {
        ...state,
        partList: updatedPartList,
        materialsList: addMaterialToList ? [action.payload.material, ...state.materialsList ].sort() : [ ...state.materialsList],
        itemTypesList: addItemTypeToList ? [action.payload.itemType, ...state.itemTypesList ].sort() : [ ...state.itemTypesList],
        manufacturersList: addManufacturerToList ? [action.payload.manufacturer, ...state.manufacturersList ].sort() : [ ...state.manufacturersList]
      };
      break;
    }

    case loadMaterialsListSuccess.type: {
      state = {
          ...state,
          materialsList: [...action.payload]
      };
      break;
    }

    case loadItemTypesListSuccess.type: {
      state = {
          ...state,
          itemTypesList: [...action.payload]
      };
      break;
    }

    case loadManufacturersListSuccess.type: {
      state = {
          ...state,
          manufacturersList: [...action.payload]
      };
      break;
    }

    case getItemListPartsSuccess.type: {
      state = {
        ...state,
        partList: [...action.payload],
        itemListPartsLoaded: true
      };
      break;
    }

    case deleteCustomItemSuccess.type: {
      const excluded = state.partList.filter(item => item.id !== action.payload);
      state = {
        ...state,
        partList: [...excluded],
        selectedItemId: null
      };
      break;
    }

    case resetFolderState.type: {
      state = {
        ...state,
        ...action.payload,
        itemListPartsLoaded: false,
        itemListLoaded: false
      };
      break;
    }

    case addFavoriteListItemSuccess.type: {
      state = {
        ...state,
        selectedFavorite: {
          ...state.selectedFavorite,
          items: [...state.selectedFavorite.items, action.payload]
        }
      };
      break;
    }

    case loadFavoriteSuccess.type: {
      state = {
        ...state,
        selectedFavorite: action.payload
      };
      break;
    }

    case deleteFavoriteListSuccess.type: {
      const excluded = state.favoriteLists.filter(item =>item.id !== action.payload);
      state = {
        ...state,
        favoriteLists: [...excluded],
        selectedFavorite: null
      }
      break;
    }

    case deleteFavoriteItemSuccess.type: {
      const excluded = state.selectedFavorite.items.filter(item =>item.id !== action.payload);
      state = {
        ...state,
        selectedFavorite: {
          ...state.selectedFavorite,
          items: [...excluded]
        }
      }
      break;
    }

    case clearSelectedFavorite.type: {
      state = {
        ...state,
        selectedFavorite: null
      };
      break;
    }

    case saveSeedDataSuccess.type: {
      const included = state.favoriteLists.filter(x => !action.payload.some(y => y.id === x.id));
      //merge the two arrays and resort
      state = {
        ...state,
        favoriteListsLoaded: true,
        favoriteLists: [...action.payload, ...included].sort((x,y) => x.sortOrder - y.sortOrder || x.name.localeCompare(y.name))
      };
      break;
    }

    case saveSeedDataFailed.type: {
      state = {
        ...state,
        favoriteListsLoaded: true
      };
      break;
    }
    case setIsFavoriteDataLoaded.type: {
      state = {
        ...state,
        favoriteListsLoaded: action.payload
      };
      break;
    }
  }
  return state;
}
