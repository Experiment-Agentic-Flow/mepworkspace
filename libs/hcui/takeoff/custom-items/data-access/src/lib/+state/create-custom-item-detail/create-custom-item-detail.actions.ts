import { createAction, props } from '@ngrx/store';

// The actions declared within this file are to be dispatched exclusively by the CreateCustomItemDetailComponent via the CreateCustomItemDetailFacade
// No other component or part of the system should be allowed dispatch these actions.
// They should be scoped using suffix [Create Custom Item Detail]

export const updateSizeDimensions = createAction(
  '[Create Custom Item Detail] Update Size Dimensions',
  props<{ sizeDimensions: string[] }>()
);
