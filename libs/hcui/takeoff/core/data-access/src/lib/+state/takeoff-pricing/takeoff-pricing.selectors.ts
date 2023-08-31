import { TakeoffPricing } from '@hcworkspace/hcui/takeoff/core/model';
import { createSelector } from '@ngrx/store';
import { CoreTakeoffState } from '../core-takeoff.reducer';
import { getCoreTakeoffState } from '../core-takeoff.selectors';

export const getTakeoffPricing = createSelector(
  getCoreTakeoffState,
  (state: CoreTakeoffState) => state.pricing as TakeoffPricing
);
