import { createAction, props } from '@ngrx/store';
import { DistributionboardEntity } from './distributionboard.models';

export const initDistributionboard = createAction('[Distributionboard Page] Init');

export const loadDistributionboardSuccess = createAction(
  '[Distributionboard/API] Load Distributionboard Success',
  props<{ distributionboard: DistributionboardEntity[] }>()
);

export const loadDistributionboardFailure = createAction(
  '[Distributionboard/API] Load Distributionboard Failure',
  props<{ error: any }>()
);
