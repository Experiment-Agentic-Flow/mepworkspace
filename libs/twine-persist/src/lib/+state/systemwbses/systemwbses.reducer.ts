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
  rootWorkBreakDownTypeId: string;
  isJobCostCategory: boolean;
}

export interface WbsTypeEntities extends Array<WbsTypeEntity> {}

export interface SystemwbsesState {
  wbsTypeList: WbsTypeEntities; // list of Systemwbses; analogous to a sql normalized table
  selectedId?: string | number; // which Systemwbses record has been selected
  loaded: boolean; // has the Systemwbses list been loaded
  error?: any; // last none error (if any)
  // Which wbs is just created? It's different than selectedId
  createdId?: string[] | number | string;
  createdWbsType?: WbsTypeEntities;
  isNew: boolean;
}

export interface SystemwbsesPartialState {
  readonly [SYSTEMWBSES_FEATURE_KEY]: SystemwbsesState;
}

export const initialSystemWbsesState: SystemwbsesState = {
  wbsTypeList: [],
  loaded: false,
  isNew: false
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
        wbsTypeList: [...state.wbsTypeList, ...action.payload],
        createdId: action.payload.map(i => i.rootWorkBreakDownTypeId)[0],
        createdWbsType: action.payload,
        selectedId: null
      };
      break;
    }
    case SystemwbsesActionTypes.WbsTypeCreateError: {
      state = {
        ...state,
        //wbsTypeList: [...state.wbsTypeList, action.payload],
        //createdId: action.payload.map(i => i.rootWorkBreakDownTypeId)[0],
        error: action.payload
      };
      break;
    }
    case SystemwbsesActionTypes.SelectWbs: {
      state = {
        ...state,
        createdId: null,
        createdWbsType: null,
        selectedId: action.payload
      };
      break;
    }
    case SystemwbsesActionTypes.WbsTypeCreateError: {
      state = {
        ...state,
        //wbsTypeList: [...state.wbsTypeList, action.payload],
        //createdId: action.payload.map(i => i.rootWorkBreakDownTypeId)[0],
        error: action.payload
      };
      break;
    }
  }
  return state;
}
