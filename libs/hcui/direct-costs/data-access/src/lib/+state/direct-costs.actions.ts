import { createAction, props } from '@ngrx/store';
import { DirectCostsEntity } from './direct-costs.models';

export const loadDirectCosts = createAction('[DirectCosts] Load DirectCosts');

export const loadDirectCostsSuccess = createAction(
  '[DirectCosts] Load DirectCosts Success',
  props<{ directCosts: DirectCostsEntity[] }>()
);

export const loadDirectCostsFailure = createAction('[DirectCosts] Load DirectCosts Failure', props<{ error: any }>());
