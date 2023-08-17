import { TakeoffLabor } from '@hcworkspace/hcui/takeoff/core/model';
import { createSelector } from '@ngrx/store';
import { CoreTakeoffState } from '../core-takeoff.reducer';
import { getSharedTakeoffState } from '../core-takeoff.selectors';

export const getTakeoffLabor = createSelector(
  getSharedTakeoffState,
  (state: CoreTakeoffState) => state.labor as TakeoffLabor
);
