import { SummaryAction, SummaryActionTypes } from './summary.actions';
import { PipingItem } from '../models/piping-item.model';
import { DxiBreakModule } from 'devextreme-angular/ui/nested/break-dxi';

export const SUMMARY_FEATURE_KEY = 'summary';

export type PipingItemUpdatableProperties = keyof Pick<PipingItem, "netPrice" | "discountMultiplier">;
export interface SummaryState {
  pipingItems: PipingItem[];
  pipingItemsLoaded: boolean; // has the Summary list been loaded
  error?: any; // last none error (if any)
}

export interface SummaryPartialState {
  readonly [SUMMARY_FEATURE_KEY]: SummaryState;
}

export const initialState: SummaryState = {
  pipingItems: [],
  pipingItemsLoaded: false
};

export function summaryReducer(state: SummaryState = initialState, action: SummaryAction): SummaryState {
  switch (action.type) {
    case SummaryActionTypes.PipingItemsLoaded: {
      state = {
        ...state,
        pipingItems: action.payload,
        pipingItemsLoaded: true
      };
      break;
    }

    case SummaryActionTypes.UpdatePipingItemDiscountMultiplier: {
      setProperty(state.pipingItems, action.payload.id, 'discountMultiplier', action.payload.discountMultiplier);
      const item = state.pipingItems.find(p => p.id === action.payload.id);
      setProperty(state.pipingItems, action.payload.id, 'netPrice', action.payload.discountMultiplier * item.price);
      break;
    }


    case SummaryActionTypes.UpdatePipingItemNetPrice: {
      setProperty(state.pipingItems, action.payload.id, 'netPrice', action.payload.netPrice);
      const item = state.pipingItems.find(p => p.id === action.payload.id);
      setProperty(state.pipingItems, action.payload.id, 'discountMultiplier', action.payload.netPrice / item.price);
      break;
    }


  }
  return state;
}


function setProperty<k extends PipingItemUpdatableProperties>(items: PipingItem[], id: string, property: k, value: PipingItem[k]) {
  const i = items.findIndex(p => p.id === id);
  const newItem = { ...items[i] };
  newItem[property] = value;
  items[i] = newItem;

  return [...items];
}