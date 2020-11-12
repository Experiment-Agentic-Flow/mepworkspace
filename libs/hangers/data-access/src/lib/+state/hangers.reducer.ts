import { createReducer, on, Action } from '@ngrx/store';
import { Issue } from '../models/issue';

export const HANGERS_FEATURE_KEY = 'hangers';

export interface HangersState {
  accessToken: string;
  sessionId: string;
  calculationKey: string;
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
  calculationKey: '',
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
  initialHangersState
  // on(HangersStartActions.actionOne, state => ({ ...state, loaded: false, error: null })),
  // on(HangersStartActions.actionOneSuccess, state => ({ ...state, loaded: true })),
  // on(HangersStartActions.actionOneFailure, (state, { error }) => ({ ...state, error }))
);

export function hangersReducer(state: HangersState | undefined, action: Action): HangersState {
  return reducerHangers(state, action);
}
