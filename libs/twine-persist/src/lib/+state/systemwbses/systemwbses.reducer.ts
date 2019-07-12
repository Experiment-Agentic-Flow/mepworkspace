import { SystemwbsesAction, SystemwbsesActionTypes } from './systemwbses.actions';

export const SYSTEMWBSES_FEATURE_KEY = 'systemwbses';

/**
 * Interface for the 'Systemwbses' data used in
 *  - SystemwbsesState, and
 *  - systemwbsesReducer
 *
 *  Note: replace if already defined in another module
 */

/* tslint:disable:no-empty-interface */
export interface WbsTypeEntity {
  id: string;
  code: string;
  name: string;
  order: number;
  parentWorkBreakDownTypeId: string;
  isJobCostCategory: boolean;
  hierarchyLevels: number;
}

export interface SystemwbsesState {
  wbsTypeList: WbsTypeEntity[]; // list of Systemwbses; analogous to a sql normalized table
  selectedId?: string | number; // which Systemwbses record has been selected
  loaded: boolean; // has the Systemwbses list been loaded
  error?: any; // last none error (if any)
  // Which wbs is just created? It's different than selectedId
  createdId?: string | number;
  createdWbsType?: WbsTypeEntity;
}

export interface SystemwbsesPartialState {
  readonly [SYSTEMWBSES_FEATURE_KEY]: SystemwbsesState;
}

export const initialSystemWbsesState: SystemwbsesState = {
  wbsTypeList: [],
  loaded: false
};

export function systemwbsesReducer(
  state: SystemwbsesState = initialSystemWbsesState,
  action: SystemwbsesAction
): SystemwbsesState {
  switch (action.type) {
    case SystemwbsesActionTypes.SystemwbsesLoaded: {
      state = {
        ...state,
        wbsTypeList: action.payload,
        loaded: true
      };
      break;
    }
    case SystemwbsesActionTypes.WbsTypeCreated: {
      state = {
        ...state,
        wbsTypeList: [...state.wbsTypeList, action.payload],
        createdId: action.payload.id,
        createdWbsType: action.payload
      };
      break;
    }
  }
  return state;
}
