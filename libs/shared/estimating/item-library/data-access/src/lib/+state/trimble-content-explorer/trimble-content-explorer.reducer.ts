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
  extendedData: [],
  listId: undefined,
};

const reducer = createReducer(
  initialTrimbleContentExplorerState,
  on(TrimbleContentExplorerActions.getExtendedDataSuccess, (state, action) => ({
    ...state,
    extendedData: action.extendedData,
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
    updatedItem.itemProps.customLaborManuallyChanged = itemProps.customLaborManuallyChanged;
  }
  if (itemProps.discountMultiplier !== undefined) {
    updatedItem.itemProps.discountMultiplier = itemProps.discountMultiplier;
    updatedItem.itemProps.discountMultiplierManuallyChanged = itemProps.discountMultiplierManuallyChanged;
  }
  if (itemProps.netPrice !== undefined) {
    updatedItem.itemProps.netPrice = itemProps.netPrice;
    updatedItem.itemProps.netPriceManuallyChanged = itemProps.netPriceManuallyChanged;
  }

  return updatedItem;
}
