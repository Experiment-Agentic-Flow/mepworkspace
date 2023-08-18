import { TakeoffPricing } from '@hcworkspace/hcui/takeoff/core/model';
import { createSelector } from '@ngrx/store';
import { CoreTakeoffState } from '../core-takeoff.reducer';
import { getSharedTakeoffState } from '../core-takeoff.selectors';

export const getTakeoffPricing = createSelector(
  getSharedTakeoffState,
  (state: CoreTakeoffState) => state.pricing as TakeoffPricing
);
