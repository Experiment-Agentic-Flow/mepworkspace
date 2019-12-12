import { ScheduleitemsAction, ScheduleitemsActionTypes } from './scheduleitems.actions';
import { ScheduleItem, newScheduleItem } from '../../models/scheduleitem.model';

export const SCHEDULEITEMS_FEATURE_KEY = 'scheduleitems';

export interface ScheduleitemsState {
  scheduleItems: ScheduleItem[];
  selectedId?: string;
  loaded: boolean; // Has the Scheduleitems list been loaded?
  error?: any; // Last none error (if any)
}

export interface ScheduleitemsPartialState {
  readonly [SCHEDULEITEMS_FEATURE_KEY]: ScheduleitemsState;
}

export const initialState: ScheduleitemsState = {
  scheduleItems: [newScheduleItem],
  loaded: false
};

export function reducer(state: ScheduleitemsState = initialState, action: ScheduleitemsAction): ScheduleitemsState {
  switch (action.type) {
    case ScheduleitemsActionTypes.ScheduleitemsLoaded: {
      state = {
        ...state,
        scheduleItems: action.payload,
        loaded: true
      };
      break;
    }
  }
  return state;
}