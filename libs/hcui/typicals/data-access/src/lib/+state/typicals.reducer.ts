import { Action, createReducer, on } from '@ngrx/store';
import * as TypicalsActions from './typicals.actions';

export const TYPICALS_FEATURE_KEY = 'typicals';

export interface TypicalsState {
  isTypicalSuccessfullyCreated: boolean;
  existingTypicals: { name: string }[];
}

export interface TypicalsPartialState {
  readonly [TYPICALS_FEATURE_KEY]: TypicalsState;
}

export const initialState: TypicalsState = {
  isTypicalSuccessfullyCreated: false,
  existingTypicals: [
    { name: 'room 1' },
    { name: 'room 2' },
    { name: 'room 3' },
    { name: 'room 4' },
    { name: 'room 5' },
    { name: 'room 6' },
    { name: 'room 7' },
    { name: 'room 8' },
    { name: 'room 9' },
    { name: 'room 10' },
  ]
};

export const reducer = createReducer(
  initialState,
  on(TypicalsActions.createTypicalSuccess, (state) => ({
    ...state,
    isTypicalSuccessfullyCreated: true,
  })),
  on(TypicalsActions.resetTypicalCreated, (state) => ({
    ...state,
    isTypicalSuccessfullyCreated: false,
  }))
);

export function typicalsReducer(state: TypicalsState | undefined, action: Action) {
  return reducer(state, action);
}
