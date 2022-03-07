/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { createReducer, on, Action } from '@ngrx/store';
import { DistributionPreferences } from '../models/distribution-preferences.model';
import { Issue } from '../models/issue.model';
import { Table } from '../models/table.model';
import { HarcodedUserTables } from '../repositories/harcoded-user-tables.repository';
import * as HangersInitializeActions from './hangers-initialize.actions';
import * as HangersStatusActions from './hangers-status.actions';
import * as HangersStartActions from './hangers-start.actions';
import * as HangersApplyModelActions from './hangers-apply-model.actions';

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
  spinnerLabel: string;
  spinnerVisible: boolean;
  warningVisible: boolean;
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
  table: HarcodedUserTables.Table,
  tables: HarcodedUserTables.Tables,
  hangersOptionsLoaded: false,
  distributionPreferences: { equalDistances: false, distanceFromFitting: 250, tableId: HarcodedUserTables.Table.id },
  validSelection: false,
  spinnerLabel: '',
  spinnerVisible: false,
  warningVisible: false,
};

export class HangersOptions {
  TableName: string;
  EqualDistances: boolean;
  DistanceFromFitting: number;
}

const reducerHangers = createReducer(
  initialHangersState,
  on(HangersInitializeActions.InitDistribution, (state, { spinnerLabel, spinnerVisible } ) => {
    return {
      ...state,
      validSelection: false, //disable place button
      warningVisible: false, //disable warning 
      spinnerLabel: spinnerLabel,
      spinnerVisible: spinnerVisible,
    };
  }),
  on(HangersInitializeActions.InitDistributionSuccess, (state, { distributionKey }) => {
    return {
      ...state,
      distributionKey: distributionKey,
    };
  }),
  on(HangersStatusActions.PollDistributionSuccess, (state) => {
    return {
      ...state,
      progressStatus: 'Succeded',
    };
  }),
  on(HangersStartActions.StartDistributionSuccess, (state) => {
    return {
      ...state,
      progressStatus: 'Poll',
    };
  }),
  on(HangersStatusActions.PollDistributionCanceled, (state) => {
    return {
      ...state,
      validSelection: true,
      spinnerVisible: false,
      warningVisible: true,
      progressStatus: 'Canceled',
    };
  }),
  on(HangersStatusActions.PollDistributionCanceledNoWarnings, (state) => {
    return {
      ...state,
      validSelection: true,
      spinnerVisible: false,
      warningVisible: false,
      progressStatus: 'Canceled',
    };
  }),
  on(
    HangersInitializeActions.InitPlaceDistributionSuccess,
    (state, { accessToken, sessionId }) => {
      return {
        ...state,
        accessToken,
        sessionId
      };
    }
  ),
  on(HangersApplyModelActions.PollApplyModel, (state, { spinnerLabel, spinnerVisible }) => {
    return {
      ...state,
      spinnerLabel: spinnerLabel,
      spinnerVisible: spinnerVisible,
    };
  }),
  on(HangersApplyModelActions.ApplyModelFinished, (state, { spinnerLabel, spinnerVisible }) => {
    return {
      ...state,
      validSelection: true,
      spinnerLabel: spinnerLabel,
      spinnerVisible: spinnerVisible,
    };
  }),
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
  }),
  on(HangersInitializeActions.UpdateEqualDistance, (state, { useEqualDistance }) => {
    return {
      ...state,
      distributionPreferences: { ...state.distributionPreferences, equalDistances: useEqualDistance },
    };
  }),
  on(HangersInitializeActions.UpdateDistanceFromFitting, (state, { distance }) => {
    return {
      ...state,
      distributionPreferences: { ...state.distributionPreferences, distanceFromFitting: distance },
    };
  }),
  on(HangersInitializeActions.UpdateTableId, (state, { tableId }) => {
    return {
      ...state,
      distributionPreferences: { ...state.distributionPreferences, tableId: tableId },
    };
  })
);

export function hangersReducer(state: HangersState | undefined, action: Action): HangersState {
  return reducerHangers(state, action);
}
