import { LabEqDbsAction, LabEqDbsActionTypes } from './labeqdb.actions';
// tslint:disable-next-line: nx-enforce-module-boundaries
import { LabEqDbDto } from '../models/dto/labeqdbdto';
import * as LabEqActions from './labeqdb.actions';
import { Action, createReducer, on } from '@ngrx/store';

export const LABEQDBS_FEATURE_KEY = 'labeqdb';

export interface LabEqDbsState {
  list: LabEqDbDto[]; // list of LabEqDbs; analogous to a sql normalized table
  loaded: boolean; // has the LabEqDbs list been loaded
  error?: any; // last known error (if any)
  created?: LabEqDbDto;
  createdId?: string | number;
  updated?: LabEqDbDto;
  updatedError?: { LabEqDb: LabEqDbDto, error: string };
  duplicatedId?: string;
  duplicated?: LabEqDbDto;
  restoredLabEqDb?: LabEqDbDto;
  restoredLabEqDbId?: string;
  deletedLabEqDbId?: string;
}

export interface LabEqDbsStatePartialState {
  readonly [LABEQDBS_FEATURE_KEY]: LabEqDbsState;
}

export interface LabEqDbsPartialState {
  readonly [LABEQDBS_FEATURE_KEY]: LabEqDbsState;
}

export const initialLabEqDbState: LabEqDbsState = {
  list: [],
  loaded: false,
  error: undefined,
  restoredLabEqDb: undefined,
  restoredLabEqDbId: undefined,
  deletedLabEqDbId: undefined,
  duplicatedId: undefined,
  duplicated: undefined,
  createdId: undefined,
  created: undefined,
  updated: undefined,
  updatedError: undefined,
};

// export function LabEqDbsReducer(
//   state: LabEqDbsState = initialLabEqDbState,
//   action: LabEqDbsAction
// ): LabEqDbsState {
//   switch (action.type) {
//     case LabEqActions.LabEqDbsLoaded: {
//       state = {
//         ...state,
//         list: action.data,
//         loaded: true,
//         updated: null
//       };
//       break;
//     }

//     case LabEqDbsActionTypes.LabEqDbUpdated: {
//       const targetLabEqDbIndex = state.list.findIndex(x => x.id === action.payload.id);
//       const LabEqDb = state.list[targetLabEqDbIndex];
//       // Merge updated w/ existing
//       const updatedLabEqDb = {
//         ...LabEqDb,
//         ...action.payload
//       };

//       const LabEqDbList = [...state.list];
//       LabEqDbList[targetLabEqDbIndex] = updatedLabEqDb;

//       state = {
//         ...state,
//         list: LabEqDbList,
//         loaded: true,
//         updated: action.payload
//       };
//       break;
//     }

//     case LabEqDbsActionTypes.LabEqDbUpdateError: {
//       state = {
//         ...state,
//         updatedError: { LabEqDb: state.list.find(l => l.id === action.payload.id), error: action.payload.error.error }
//       };
//       break;
//     }

//     case LabEqDbsActionTypes.LabEqDbCreated: {
//       state = {
//         ...state,
//         list: [...state.list, action.payload],
//         createdId: action.payload.id,
//         created: action.payload
//       };
//       break;
//     }

//     case LabEqDbsActionTypes.LabEqDbDeleted: {
//       const index = state.list.findIndex(ct => ct.id === action.payload);
//       const LabEqDb = state.list[index];

//       const updatedLabEqDb = {
//         ...LabEqDb,
//         isDeleted: true,
//       };

//       const LabEqDbsList = [...state.list];
//       LabEqDbsList[index] = updatedLabEqDb;
//       state = {
//         ...state,
//         list: LabEqDbsList,
//         deletedLabEqDbId: action.payload
//       };
//       break;

//     }
//     case LabEqDbsActionTypes.LabEqDbHardDeleted: {
//       const index = state.list.findIndex(ct => ct.id === action.id);
//       const oldLabEqDbstate = [...state.list];
//       if (index >= 0) {
//         oldLabEqDbstate.splice(index, 1);
//       }
//       state = {
//         ...state,
//         list: oldLabEqDbstate
//       };
//       break;
//     }
//     case LabEqDbsActionTypes.LabEqDbRestored: {
//       const index = state.list.findIndex(ct => ct.id === action.payload.id);
//       const LabEqDb = state.list[index];

//       const updatedLabEqDb = {
//         ...LabEqDb,
//         ...action.payload,
//         isDeleted: false
//       };

//       const LabEqDbsList = [...state.list];
//       LabEqDbsList[index] = updatedLabEqDb;

//       state = {
//         ...state,
//         list: LabEqDbsList,
//         restoredLabEqDbId: action.payload.id,
//         restoredLabEqDb: action.payload
//       };
//       break;
//     }
//     case LabEqDbsActionTypes.LabEqDbDuplicated: {
//       state = {
//         ...state,
//         list: [...state.list, action.payload],
//         duplicatedId: action.payload.id,
//         duplicated: action.payload
//       };
//       break;
//     }
//     case LabEqDbsActionTypes.ClearLabEqDbUpdateError: {
//       state = {
//         ...state,
//         updatedError: undefined
//       };
//       break;
//     }

//     case LabEqDbsActionTypes.ClearRestoredLabEqDb: {
//       state = {
//         ...state,
//         restoredLabEqDbId: undefined,
//         restoredLabEqDb: undefined
//       }
//       break;
//     }

//     case LabEqDbsActionTypes.ClearDeletedLabEqDb: {
//       state = {
//         ...state,
//         deletedLabEqDbId: undefined
//       }
//       break;
//     }

//     case LabEqDbsActionTypes.ClearCreatedLabEqDb: {
//       state = {
//         ...state,
//         created: undefined,
//         createdId: undefined

//       };
//       break;
//     }

//     case LabEqDbsActionTypes.ClearLabEqDb: {
//       state = {
//         ...initialLabEqDbState
//       }
//       break;
//     }

//     case LabEqDbsActionTypes.ClearDuplicatedLabEqDb: {
//       state = {
//         ...state,
//         duplicatedId: undefined,
//         duplicated: undefined
//       }
//       break;
//     }

//     case LabEqDbsActionTypes.ClearUpdatedLabEqDb: {
//       state = {
//         ...state,
//         updated: undefined
//       };
//       break;
//     }
//   }
//   return state;
// }

const labEqDbReducer = createReducer(
  initialLabEqDbState,
  on(LabEqActions.LoadLabEqDbs, (state: LabEqDbsState, action) => ({
    ...state,
    loaded: false,
  })),

  on(LabEqActions.LabEqDbsLoaded, (state: LabEqDbsState, action) => ({
    ...state,
    list: action.payload,
    loaded: true,
  })),

  on(LabEqActions.LabEqDbsLoadError, (state: LabEqDbsState, action) => ({
    ...state,
    list: [],
    error: action.error,
    loaded: true,
  })),

  on(LabEqActions.LabEqDbCreated, (state: LabEqDbsState, action) => ({
    ...state,
    list: [...state.list, action.payload],
  })),
);

export function reducer(state: LabEqDbsState | undefined, action: Action) {
  return labEqDbReducer(state, action);
}
