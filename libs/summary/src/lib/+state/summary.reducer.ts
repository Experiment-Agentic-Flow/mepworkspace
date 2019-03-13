import { SummaryAction, SummaryActionTypes } from './summary.actions';
import { PricedItem } from '../models/priced-item.model';
import { DxiBreakModule } from 'devextreme-angular/ui/nested/break-dxi';

export const SUMMARY_FEATURE_KEY = 'summary';

export type UpdatablePropertyNames = "netPrice" |  "discountMultiplier" | 'laborHours'
export type PricedItemUpdatableProperties = keyof Pick<PricedItem, UpdatablePropertyNames >;

interface UpdateType {
  property: PricedItemUpdatableProperties,
  value: any
}

export interface SummaryState {
  pricedItems: PricedItem[];
  pricedItemsLoaded: boolean; // has the Summary list been loaded
  error?: any; // last none error (if any)
}

export interface SummaryPartialState {
  readonly [SUMMARY_FEATURE_KEY]: SummaryState;
}

export const initialState: SummaryState = {
  pricedItems: [],
  pricedItemsLoaded: false
};

export function summaryReducer(state: SummaryState = initialState, action: SummaryAction): SummaryState {
  switch (action.type) {
    case SummaryActionTypes.PricedItemsLoaded: {
      state = {
        ...state,
        pricedItems: action.payload,
        pricedItemsLoaded: true
      };
      break;
    }

    case SummaryActionTypes.UpdatePricedItemDiscountMultiplier: {
      
      const item = state.pricedItems.find(p => p.id === action.payload.id);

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
        pricedItems: setProperties(state.pricedItems, action.payload.id, update)
      };
      
      break;
      
    }

    case SummaryActionTypes.UpdatePricedItemNetPrice: {

      const item = state.pricedItems.find(p => p.id === action.payload.id);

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
        pricedItems: setProperties(state.pricedItems, action.payload.id, update)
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
        pricedItems: setProperties(state.pricedItems, action.payload.id, update)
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