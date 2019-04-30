import { SummaryAction, SummaryActionTypes } from './summary.actions';
import { PricedItem } from '../models/priced-item.model';
import { TakeoffSummary, SummaryModel } from '../models/takeoff-summary.model';

export const SUMMARY_FEATURE_KEY = 'summary';

export type UpdatablePropertyNames = 'netPrice' | 'netPriceManuallyChanged'
  |  'discountMultiplier' | 'discountMultiplierManuallyChanged'
  | 'laborHours' | 'laborHoursManuallyChanged'
export type PricedItemUpdatableProperties = keyof Pick<PricedItem, UpdatablePropertyNames>;

interface UpdateItem {
  property: PricedItemUpdatableProperties,
  value: any
}

interface Update {
  id: any
  updateItems: UpdateItem[]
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
          ...action.summary, ...{ selectedPricedItemIds: [] }
        },
        summaryLoaded: true
      };
      break;
    }

    case SummaryActionTypes.BulkUpdatePricedItemDiscountMultiplier: {

      const items = state.summary.pricedItems.filter(item => state.summary.selectedPricedItemIds.indexOf(item.id) >= 0);
      const update = getDiscountMultiplierUpdate(items, action.payload.discountMultiplier);

      state = {
        ...state,
        summary: {
          ...state.summary, pricedItems: setProperties(state.summary.pricedItems, update), selectedPricedItemIds: []
        }
      }    
      break;
    }

    case SummaryActionTypes.UpdatePricedItemDiscountMultiplier: {
      
      const item: PricedItem = state.summary.pricedItems.find(items => items.id === action.payload.id);

      const update = getDiscountMultiplierUpdate([item], action.payload.discountMultiplier);

      state = {
        ...state,
        summary: { ...state.summary, pricedItems: setProperties(state.summary.pricedItems,update) }
      };
      
      break;
      
    }

    case SummaryActionTypes.UpdatePricedItemNetPrice: {

      const item = state.summary.pricedItems.find(p => p.id === action.payload.id);

      const update: Update=
      {
        id: item.id,
        updateItems: [
          {
            property: 'netPrice',
            value: action.payload.netPrice
          },
          {
            property: 'discountMultiplier',
            value: action.payload.netPrice / item.price
          },
          {
            property: 'netPriceManuallyChanged',
            value: true
          },
          {
            property: 'discountMultiplierManuallyChanged',
            value: false
          },
        ]

      };

      state = {
        ...state,
        summary: { ...state.summary, pricedItems: setProperties(state.summary.pricedItems, update) }
      };

      break;
    }

    case SummaryActionTypes.UpdatePricedItemLaborHours: {

      const update: Update = 
      {
        id: action.payload.id,
        updateItems: [
          {
            property: 'laborHours',
            value: action.payload.laborHours
          },
          {
            property: 'laborHoursManuallyChanged',
            value: true
          }
        ]
      };

      state = {
        ...state,
        summary: { ...state.summary, pricedItems: setProperties(state.summary.pricedItems, update) }
      };
  
      break;
      
    }
    case SummaryActionTypes.UpdateSelectedPricedItems: {

      state = {
        ...state,
        summary: { ...state.summary, selectedPricedItemIds: action.payload.ids }
      }

      break;
    }
  
  }
  return state;
}

function getDiscountMultiplierUpdate(items: PricedItem[], discountMultiplier: number) : Update[] {
  const update: Update[]=[];
  items.forEach(item => {
    update.push(
      {
        id: item.id,
        updateItems: [
          {
            property: 'discountMultiplier',
            value: discountMultiplier
          },
          {
            property: 'netPrice',
            value: item.price * discountMultiplier
          },
          {
            property: 'discountMultiplierManuallyChanged',
            value: true
          },
          {
            property: 'netPriceManuallyChanged',
            value: false
          },          
        ]
      });
  });

  return update;

}

function setProperties<T extends { id: any }>(items: T[], updates: Update[] | Update): T[] {
  
  const updatesList = [...updates];
  updatesList.forEach(update => {
    const index = items.findIndex(item => item.id === update.id);
    const newItem = { ...items[index] };
    update.updateItems.forEach(updateItem => {
        newItem[updateItem.property] = updateItem.value;
    });
    items[index] = newItem;
  });
  return [...items];
}