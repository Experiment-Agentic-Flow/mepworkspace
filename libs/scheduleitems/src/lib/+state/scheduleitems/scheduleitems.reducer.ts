import { ScheduleitemsAction, ScheduleitemsActionTypes } from './scheduleitems.actions';


export enum QuantityType {
  countBased = "countBased",
  lengthBased = "lengthBased"
}

export interface ScheduleItem {
  id: string;
  symbol: string;
  description: string;
  itemType: string;
  labor: number;
  price: number;
  quantityType: QuantityType;
}

export const initialScheduleItemState: ScheduleItem = {
  id: '',
  symbol: '',
  description: '',
  itemType: '',
  labor: 0.000,
  price: 0.00,
  quantityType: QuantityType.countBased
}


export const SCHEDULEITEMS_FEATURE_KEY = 'scheduleitems';

/**
 * Interface for the 'Scheduleitems' data used in
 *  - ScheduleitemsState, and the reducer function
 *
 *  Note: replace if already defined in another module
 */

/* tslint:disable:no-empty-interface */
export interface Entity {}

export interface ScheduleitemsState {
  list: Entity[]; // list of Scheduleitems; analogous to a sql normalized table
  selectedId?: string | number; // which Scheduleitems record has been selected
  loaded: boolean; // has the Scheduleitems list been loaded
  error?: any; // last none error (if any)
}

export interface ScheduleitemsPartialState {
  readonly [SCHEDULEITEMS_FEATURE_KEY]: ScheduleitemsState;
}

export const initialState: ScheduleitemsState = {
  list: [],
  loaded: false
};

export function reducer(state: ScheduleitemsState = initialState, action: ScheduleitemsAction): ScheduleitemsState {
  switch (action.type) {
    case ScheduleitemsActionTypes.ScheduleitemsLoaded: {
      state = {
        ...state,
        list: action.payload,
        loaded: true
      };
      break;
    }
  }
  return state;
}
