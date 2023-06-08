import { TakeoffSize } from '@hcworkspace/hcui/takeoff/shared/model';
import { createSelector } from '@ngrx/store';
import { SharedTakeoffState } from '../shared-takeoff.reducer';
import { getSharedTakeoffState } from '../shared-takeoff.selectors';

export const getTakeoffSize = createSelector(
  getSharedTakeoffState,
  (state: SharedTakeoffState) => state.size as TakeoffSize
);
