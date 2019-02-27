import { SummaryAction, SummaryActionTypes } from './summary.actions';
import { PipingItem } from '../models/piping-item.model';

export const SUMMARY_FEATURE_KEY = 'summary';

export type UpdatablePipingItemProperties = keyof Pick<PipingItem, 'quotedNetPrice' | 'quotedDiscount' | 'labor' | 'laborAdjustment'>;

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
    case SummaryActionTypes.UpdatePipingItem: {
      setProperty(state.pipingItems, action.payload.id, action.payload.property, action.payload.value);
    }
  }
  return state;
}

function setProperty<k extends UpdatablePipingItemProperties>(items: PipingItem[], id: string, property: k, value: PipingItem[k]) {
  const i = items.findIndex(d => d.id === id);
  const newItem = { ...items[i] };
  newItem[property] = value;
  items[i] = newItem;

  return [ ...items ];
}