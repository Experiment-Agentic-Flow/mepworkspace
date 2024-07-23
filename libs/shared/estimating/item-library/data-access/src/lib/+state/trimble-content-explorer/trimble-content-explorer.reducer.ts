import { Action, createReducer, on } from '@ngrx/store';
import * as TrimbleContentExplorerActions from './trimble-content-explorer.actions';
import { TrimbleContentListItem, TrimbleContentProps } from '../../models/trimble-content-list-item.model';

export const TRIMBLE_CONTENT_EXPLORER_FEATURE_KEY = 'trimbleContentExplorer';

export interface TrimbleContentExplorerState {
  extendedData: TrimbleContentListItem[];
  listId: string;
}

export interface TrimbleContentExplorerPartialState {
  readonly [TRIMBLE_CONTENT_EXPLORER_FEATURE_KEY]: TrimbleContentExplorerState;
}

export const initialTrimbleContentExplorerState: TrimbleContentExplorerState = {
  extendedData: undefined,
  listId: undefined,
};

const reducer = createReducer(
  initialTrimbleContentExplorerState,
  on(TrimbleContentExplorerActions.getExtendedDataSuccess, (state, action) => ({
    ...state,
    extendedData: action.extendedData,
  })),
  on(TrimbleContentExplorerActions.loadListSuccess, (state, action) => ({
    ...state,
    listId: action.ListId,
  })),
  on(TrimbleContentExplorerActions.getExtendedData, (state) => ({
    ...state,
    extendedData: undefined,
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
  }))
);

export function trimbleContentExplorerReducer(state: TrimbleContentExplorerState | undefined, action: Action) {
  return reducer(state, action);
}

export function updateProperty(
  item: TrimbleContentListItem,
  itemProps: Partial<TrimbleContentProps>
): TrimbleContentListItem {
  let updatedItem = { ...item, itemProps: { ...item.itemProps } };
  if (itemProps.customLabor !== undefined) {
    updatedItem.itemProps.customLabor = itemProps.customLabor;
  }
  if (itemProps.discountMultiplier !== undefined && itemProps.netPrice === null) {
    updatedItem.itemProps.discountMultiplier = itemProps.discountMultiplier;
    updatedItem.itemProps.netPrice = itemProps.netPrice;
  }
  if (itemProps.netPrice !== undefined && itemProps.discountMultiplier === null) {
    updatedItem.itemProps.netPrice = itemProps.netPrice;
    updatedItem.itemProps.discountMultiplier = itemProps.discountMultiplier;
  }

  return updatedItem;
}
