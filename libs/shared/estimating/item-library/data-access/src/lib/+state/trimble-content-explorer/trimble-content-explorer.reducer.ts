import { Action, createReducer, on } from '@ngrx/store';
import * as TrimbleContentExplorerActions from './trimble-content-explorer.actions';
import { TrimbleContentListItem, TrimbleContentProps } from '../../models/trimble-content-list-item.model';

export const TRIMBLE_CONTENT_EXPLORER_FEATURE_KEY = 'trimbleContentExplorer';

export interface TrimbleContentExplorerState {
  extendedData: TrimbleContentListItem[];
  listId: string;
  extendedDataLoadedSuccessfully: boolean;
}

export interface TrimbleContentExplorerPartialState {
  readonly [TRIMBLE_CONTENT_EXPLORER_FEATURE_KEY]: TrimbleContentExplorerState;
}

export const initialTrimbleContentExplorerState: TrimbleContentExplorerState = {
  extendedData: [],
  listId: undefined,
  extendedDataLoadedSuccessfully: undefined
};

const reducer = createReducer(
  initialTrimbleContentExplorerState,
  on(TrimbleContentExplorerActions.getExtendedDataSuccess, (state, action) => ({
    ...state,
    extendedData: action.extendedData,
    extendedDataLoadedSuccessfully: true
  })),
  on(
    TrimbleContentExplorerActions.loadListSuccess,
    TrimbleContentExplorerActions.createListSuccess,
    (state, action) => ({
      ...state,
      listId: action.listId,
    })
  ),
  on(TrimbleContentExplorerActions.getExtendedData, (state) => ({
    ...state,
    extendedData: undefined,
  })),
  on(TrimbleContentExplorerActions.getExtendedDataFailure, (state) => ({
    ...state,
    extendedData: null,
    extendedDataLoadedSuccessfully: false
  })),
  on(TrimbleContentExplorerActions.createExtendedDataItemSuccess, (state, action) => ({
    ...state,
    extendedData: [...state.extendedData, action.item],
  })),
  on(TrimbleContentExplorerActions.updateExtendedDataItemSuccess, (state, action) => ({
    ...state,
    extendedData: state.extendedData.map((item) =>
      item.id === action.id ? updateProperty(item, action.itemProps) : item
    ),
  })),
  on(TrimbleContentExplorerActions.deleteExtendedDataItemSuccess, (state, action) => ({
    ...state,
    extendedData: state.extendedData.filter((item) => item.id !== action.itemId),
  })),
  on(TrimbleContentExplorerActions.resetLoadedExtendedDataSuccessfully, (state, action) => ({
    ...state,
    extendedDataLoadedSuccessfully: undefined
  })),
);

export function trimbleContentExplorerReducer(state: TrimbleContentExplorerState | undefined, action: Action) {
  return reducer(state, action);
}

export function updateProperty(
  item: TrimbleContentListItem,
  itemProps: Partial<TrimbleContentProps>
): TrimbleContentListItem {
  let updatedItem = { ...item, itemProps: { ...item.itemProps } };
  updatedItem.itemProps = itemProps;

  return updatedItem;
}
