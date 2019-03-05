import { SummaryAction, SummaryActionTypes } from './summary.actions';
import { PipingItem } from '../models/piping-item.model';
import { DxiBreakModule } from 'devextreme-angular/ui/nested/break-dxi';

export const SUMMARY_FEATURE_KEY = 'summary';

export type PipingItemUpdatableProperties = keyof Pick<PipingItem, "netPrice" |  "discountMultiplier">;

interface UpdateType {
  property: PipingItemUpdatableProperties,
  value: any
}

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
      
      const item = state.pipingItems.find(p => p.id === action.payload.id);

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
        pipingItems: setProperties(state.pipingItems, action.payload.id, update)
      };
      
      break;
      
    }


    case SummaryActionTypes.UpdatePipingItemNetPrice: {

      const item = state.pipingItems.find(p => p.id === action.payload.id);

      const update: UpdateType[] = [
        {
          property: 'netPrice',
          value: action.payload.netPrice
        },
        {
          property: 'discountMultiplier',
          value: action.payload.netPrice / item.netPrice
        }
      ];

      state = {
        ...state,
        pipingItems: setProperties(state.pipingItems, action.payload.id, update)
      };

      break;
    }

  }
  return state;
}


function setProperties<k extends PipingItemUpdatableProperties>(items: PipingItem[], id: string, keyValues: { property: k, value: PipingItem[k] }[]) {
  const i = items.findIndex(p => p.id === id);
  const newItem = { ...items[i] };
  keyValues.forEach(kv => {
    newItem[kv.property] = kv.value;
  });
  items[i] = newItem;
  return [...items];
}