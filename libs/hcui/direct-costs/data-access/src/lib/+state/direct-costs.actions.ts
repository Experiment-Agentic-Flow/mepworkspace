import { createAction, props, union } from '@ngrx/store';
import { DirectCost } from '../models/direct-cost';

export const togglePanel = createAction('[Direct Costs] Toggle Panel', props<{ opened: boolean }>());
export const loadDirectCosts = createAction('[Direct Costs] Load DirectCosts', props<{ contractId: string }>());
export const loadDirectCostsSuccess = createAction(
  '[Direct Costs] Load DirectCosts Success',
  props<{ payload: DirectCost[] }>()
);
export const loadDirectCostsFailure = createAction('[Direct Costs] Load DirectCosts Failure');

const directCostsActions = union({
  togglePanel,
  loadDirectCosts,
  loadDirectCostsSuccess,
  loadDirectCostsFailure,
});

export type DirectCostsActionsUnion = typeof directCostsActions;
