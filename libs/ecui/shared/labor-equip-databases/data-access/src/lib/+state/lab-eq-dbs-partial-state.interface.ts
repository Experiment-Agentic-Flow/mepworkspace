import { LABEQDBS_FEATURE_KEY } from './labeqdb.reducer';
import { LabEqDbsState } from './lab-eq-dbs-state.interface';

export interface LabEqDbsStatePartialState {
  readonly [LABEQDBS_FEATURE_KEY]: LabEqDbsState;
}

export interface LabEqDbsPartialState {
  readonly [LABEQDBS_FEATURE_KEY]: LabEqDbsState;
}
