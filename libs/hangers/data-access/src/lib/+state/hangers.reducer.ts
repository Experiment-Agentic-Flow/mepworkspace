/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { createReducer, on, Action } from '@ngrx/store';
import { DistributionPreferences } from '../models/distribution-preferences.model';
import { Issue } from '../models/issue.model';
import { Table } from '../models/table.model';
import * as HangersInitializeActions from './hangers-initialize.actions';


export const HANGERS_FEATURE_KEY = 'hangers';

export interface HangersState {
  accessToken: string;
  sessionId: string;
  distributionKey: string;
  prepareStatus: string;
  progressStatus: string;
  issues: Issue[];
  platformURL: string;
  hangersOptions: HangersOptions;
  hangersOptionsLoaded: boolean;
  table: Table;
  tables: Table[];
  distributionPreferences: DistributionPreferences;
  validSelection:boolean;
}

export interface HangersPartialState {
  readonly [HANGERS_FEATURE_KEY]: HangersState;
}

export const initialHangersState: HangersState = {
  accessToken: '',
  sessionId: '',
  distributionKey: '',
  progressStatus: '',
  prepareStatus: '',
  issues: [],
  platformURL: '',
  hangersOptions: {
    TableName: '',
    EqualDistances: false,
    DistanceFromFitting: 0.0
  },
  table: {
    id : '',
    presetName: '',
    distributionDimensionsList: null
  },
  tables: [{id : '',
  presetName: '',
  distributionDimensionsList: null}],
  hangersOptionsLoaded: false,
  distributionPreferences: {equalDistances:false, distanceFromFitting:250, tableId:''},
  validSelection:false
};

export class HangersOptions {
  TableName: string;
  EqualDistances: boolean;
  DistanceFromFitting: number;
}

const reducerHangers = createReducer(
  initialHangersState,
  on(
    HangersInitializeActions.InitDistributionSuccess,
    (state, { accessToken, sessionId, distributionKey, platformURL }) => {
      return {
        ...state,
        accessToken,
        sessionId,
        distributionKey: distributionKey,
        platformURL
      };
    }
  ),
  on(
    HangersInitializeActions.InitPreferencesSuccess,
    (state, { distributionPreferences}) => {
      return {
        ...state,
        distributionPreferences
      };
    }
  ),
  on(
    HangersInitializeActions.InitTableSuccess,
    (state, { table}) => {
      return {
        ...state,
        table
      };
    }
  ),
  on(
    HangersInitializeActions.InitTablesSuccess,
    (state, { tables}) => {
      return {
        ...state,
        tables
      };
    }
  ),
  on(
    HangersInitializeActions. UpdateValidSelection,
    (state, { validSelection}) => {
      return {
        ...state,
        validSelection
      };
    }
  )
);

export function hangersReducer(state: HangersState | undefined, action: Action): HangersState {
  return reducerHangers(state, action);
}