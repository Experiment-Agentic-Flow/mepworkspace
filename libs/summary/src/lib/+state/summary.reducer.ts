import { SummaryAction, SummaryActionTypes } from './summary.actions';
import { PricedItem } from '../models/priced-item.model';
import { TakeoffSummary, SummaryModel } from '../models/takeoff-summary.model';

export const SUMMARY_FEATURE_KEY = 'summary';

export type UpdatablePropertyNames = 'netPrice' |  'discountMultiplier' | 'laborHours'
export type PricedItemUpdatableProperties = keyof Pick<PricedItem, UpdatablePropertyNames>;

interface UpdateType {
  property: PricedItemUpdatableProperties,
  value: any
}


export interface SummaryState {
  summary: SummaryModel;
  summaryLoaded: boolean; // has the Summary list been loaded
  error?: any; // last none error (if any)
}

export interface SummaryPartialState {
  readonly [SUMMARY_FEATURE_KEY]: SummaryState;
}

export const initialState: SummaryState = {
  summary: null,
  summaryLoaded: false
};

export function summaryReducer(state: SummaryState = initialState, action: SummaryAction): SummaryState {
  switch (action.type) {
    case SummaryActionTypes.SummaryLoaded: {
      state = {
        ...state,
        summary: {
          ...action.summary, ...{ selectedPricedItems: [] }
        },
        summaryLoaded: true
      };
      break;
    }

    case SummaryActionTypes.UpdatePricedItemDiscountMultiplier: {
      
      const item = state.summary.pricedItems.find(p => p.id === action.payload.id);

      const update: UpdateType[] = [
        {
          property: 'discountMultiplier',
          value: action.payload.discountMultiplier
        },
        {
          property: 'netPrice',
          value: item.price * action.payload.discountMultiplier
        }];

      state = {
        ...state,
        summary: { ...state.summary, pricedItems: setProperties(state.summary.pricedItems, action.payload.id, update) }
      };
      
      break;
      
    }

    case SummaryActionTypes.UpdatePricedItemNetPrice: {

      const item = state.summary.pricedItems.find(p => p.id === action.payload.id);

      const update: UpdateType[] = [
        {
          property: 'netPrice',
          value: action.payload.netPrice
        },
        {
          property: 'discountMultiplier',
          value: action.payload.netPrice / item.price
        }
      ];

      state = {
        ...state,
        summary: { ...state.summary, pricedItems: setProperties(state.summary.pricedItems, action.payload.id, update) }
      };

      break;
    }

    case SummaryActionTypes.UpdatePricedItemLaborHours: {

      const update: UpdateType[] = [
        {
          property: 'laborHours',
          value: action.payload.laborHours
        }
      ];

      state = {
        ...state,
        summary: { ...state.summary, pricedItems: setProperties(state.summary.pricedItems, action.payload.id, update) }
      };
  
      break;
      
    }
    case SummaryActionTypes.UpdateSelectedPricedItems: {

      state = {
        ...state,
        summary: { ...state.summary, selectedPricedItems: action.payload.ids }
      }

      break;
    }
  
  }
  return state;
}


function setProperties<k extends PricedItemUpdatableProperties>(items: PricedItem[], id: string, keyValues: { property: k, value: PricedItem[k] }[]) {
  const i = items.findIndex(p => p.id === id);
  const newItem = { ...items[i] };
  keyValues.forEach(kv => {
    newItem[kv.property] = kv.value;
  });
  items[i] = newItem;
  return [...items];
}