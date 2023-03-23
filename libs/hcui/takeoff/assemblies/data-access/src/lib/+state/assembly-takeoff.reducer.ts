import { createReducer } from '@ngrx/store';

export const ASSEMBLY_TAKEOFF_FEATURE_KEY = 'assemblyTakeoff';

export interface AssemblyTakeoffState {}

export const initialState: AssemblyTakeoffState = {};

export interface AssemblyTakeoffPartialState {
  readonly [ASSEMBLY_TAKEOFF_FEATURE_KEY]: AssemblyTakeoffState;
}

export const assemblyTakeoffReducer = createReducer(initialState);
