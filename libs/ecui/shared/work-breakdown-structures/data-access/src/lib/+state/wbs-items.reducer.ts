import { WbsItemsAction, WbsItemsActionTypes } from './wbs-items.actions';
import { WbsItemsState, WBSITEMS_FEATURE_KEY } from './wbs-items-state.interface';

export const initialStateWbsItems: WbsItemsState = {
  wbsItemList: [],
  loaded: false,
  selectedId: undefined,
  error: null,
  createdId: undefined,
  created: undefined,
  updated: undefined,
  deletedWbsItemId: undefined,
};

export function wbsItemsReducer(state: WbsItemsState = initialStateWbsItems, action: WbsItemsAction): WbsItemsState {
  switch (action.type) {
    case WbsItemsActionTypes.WbsItemsLoaded: {
      state = {
        ...state,
        wbsItemList: action.payload,
        loaded: true,
        updated: null,
      };
      break;
    }

    case WbsItemsActionTypes.WbsItemCreated: {
      state = {
        ...state,
        wbsItemList: [...state.wbsItemList, action.payload],
        createdId: action.payload.id,
        created: action.payload,
        updated: action.payload,
      };
      break;
    }

    case WbsItemsActionTypes.WbsItemEdited: {
      const targetWbsItemIndex = state.wbsItemList.findIndex((x) => x.id === action.payload.id);
      const wbsItem = state.wbsItemList[targetWbsItemIndex];
      // Merge updated w/ existing
      const updatedWbsItem = {
        ...wbsItem,
        ...action.payload,
      };

      const wbsItemList = [...state.wbsItemList];
      wbsItemList[targetWbsItemIndex] = updatedWbsItem;

      state = {
        ...state,
        wbsItemList: wbsItemList,
        updated: action.payload,
        loaded: true,
      };
      break;
    }

    case WbsItemsActionTypes.WbsItemDeleted: {
      const index = state.wbsItemList.findIndex((wb) => wb.id === action.id);
      const oldWbsTypestate = [...state.wbsItemList];
      if (index >= 0) {
        oldWbsTypestate.splice(index, 1);
      }
      state = {
        ...state,
        wbsItemList: oldWbsTypestate,
        selectedId: null,
        updated: null,
        deletedWbsItemId: action.id,
      };
      break;
    }
    case WbsItemsActionTypes.ClearUpdatedWbsItem: {
      state = {
        ...state,
        updated: null,
      };
      break;
    }
    case WbsItemsActionTypes.ClearCreatedWbsItem: {
      state = {
        ...state,
        created: null,
        createdId: null,
      };
      break;
    }
    case WbsItemsActionTypes.ClearWbsItemsState: {
      state = {
        ...initialStateWbsItems,
      };
    }
  }
  return state;
}
