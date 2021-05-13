import { createAction, props, union } from '@ngrx/store';
import { DirectCost } from '../models/direct-cost';

export const togglePanel = createAction('[Direct Costs] Toggle Panel', props<{ opened: boolean }>());
export const loadDirectCosts = createAction('[Direct Costs] Load DirectCosts', props<{ contractId: string }>());
export const loadDirectCostsSuccess = createAction(
  '[Direct Costs] Load DirectCosts Success',
  props<{ payload: DirectCost[] }>()
);
export const loadDirectCostsFailure = createAction('[Direct Costs] Load DirectCosts Failure');

export const saveDirectCost = createAction('[Direct Costs] Save DirectCost', props<{ directCost: DirectCost }>());
export const saveDirectCostSuccess = createAction(
  '[Direct Costs] Save DirectCost Success',
  props<{ payload: DirectCost }>()
);
export const saveDirectCostFailure = createAction('[Direct Costs] Save DirectCost Failure');

const directCostsActions = union({
  togglePanel,
  loadDirectCosts,
  loadDirectCostsSuccess,
  loadDirectCostsFailure,
  saveDirectCost,
  saveDirectCostSuccess,
  saveDirectCostFailure,
});

export type DirectCostsActionsUnion = typeof directCostsActions;
