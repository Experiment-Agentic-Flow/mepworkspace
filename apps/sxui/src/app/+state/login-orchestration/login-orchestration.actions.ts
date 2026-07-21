import { createAction, props } from '@ngrx/store';

export const initializeCustomerIdSuccess = createAction('[Login Orchestration] Initialize Customer Id Success');
export const initializeCustomerIdFailure = createAction(
  '[Login Orchestration] Initialize Customer Id Failure',
  props<{ error: any }>()
);
