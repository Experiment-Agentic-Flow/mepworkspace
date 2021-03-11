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
  validSelection: boolean;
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
    DistanceFromFitting: 0.0,
  },
  // Hardcoded tables for backup if server is not working/running
  table: {
    id: '5fca0b620737f008b936afb7',
    presetName: 'demo',
    distributionDimensionsList: [
      { diameter: 10, maxHangersDistance: 6 },
      { diameter: 88, maxHangersDistance: 45 },
    ],
  },
  tables: [
    {
      id: '5fca0b620737f008b936afb3',
      presetName: 'first',
      distributionDimensionsList: [
        { diameter: 1, maxHangersDistance: 63 },
        { diameter: 123, maxHangersDistance: 29 },
      ],
    },
    {
      id: '5fca0b620737f008b936afb4',
      presetName: 'second',
      distributionDimensionsList: [
        { diameter: 34, maxHangersDistance: 83 },
        { diameter: 19, maxHangersDistance: 2 },
        { diameter: 33, maxHangersDistance: 73 },
        { diameter: 55, maxHangersDistance:64 },
      ],
    },
    {
      id: '5fca0b620737f008b936afb5',
      presetName: 'third',
      distributionDimensionsList: [
        { diameter: 2, maxHangersDistance: 82 },
        { diameter: 3, maxHangersDistance: 2 },
        { diameter: 77, maxHangersDistance: 24 }
      ],
    },
    {
      id: '5fca0b620737f008b936afb6',
      presetName: 'fourth',
      distributionDimensionsList: [
        { diameter: 10, maxHangersDistance: 50 },
      ],
    },
    {
      id: '5fca0b620737f008b936afb8',
      presetName: 'fifth',
      distributionDimensionsList: [
        { diameter: 1, maxHangersDistance: 63 },
        { diameter: 123, maxHangersDistance: 29 },
        { diameter: 2, maxHangersDistance: 82 },
        { diameter: 3, maxHangersDistance: 2 },
        { diameter: 77, maxHangersDistance: 24 }
      ],
    },
  ],
  hangersOptionsLoaded: false,
  distributionPreferences: { equalDistances: false, distanceFromFitting: 250, tableId: '' },
  validSelection: false,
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
        platformURL,
      };
    }
  ),
  on(HangersInitializeActions.InitPreferencesSuccess, (state, { distributionPreferences }) => {
    return {
      ...state,
      distributionPreferences,
    };
  }),
  on(HangersInitializeActions.InitTableSuccess, (state, { table }) => {
    return {
      ...state,
      table,
    };
  }),
  on(HangersInitializeActions.InitTablesSuccess, (state, { tables }) => {
    return {
      ...state,
      tables,
    };
  }),
  on(HangersInitializeActions.UpdateValidSelection, (state, { validSelection }) => {
    return {
      ...state,
      validSelection,
    };
  })
);

export function hangersReducer(state: HangersState | undefined, action: Action): HangersState {
  return reducerHangers(state, action);
}
