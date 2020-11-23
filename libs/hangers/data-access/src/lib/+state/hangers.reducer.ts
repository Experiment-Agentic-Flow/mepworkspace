/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { createReducer, on, Action } from '@ngrx/store';
import { Issue } from '../models/issue.model';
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
  hangersOptionsLoaded: false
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
);

export function hangersReducer(state: HangersState | undefined, action: Action): HangersState {
  return reducerHangers(state, action);
}