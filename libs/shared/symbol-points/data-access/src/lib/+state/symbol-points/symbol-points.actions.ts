import { createAction, props } from '@ngrx/store';
import { SymbolPointsEntity } from './symbol-points.models';

export const loadSymbolPoints = createAction('[SymbolPoints] Load SymbolPoints');

export const loadSymbolPointsSuccess = createAction(
  '[SymbolPoints] Load SymbolPoints Success',
  props<{ symbolPoints: SymbolPointsEntity[] }>()
);

export const loadSymbolPointsFailure = createAction(
  '[SymbolPoints] Load SymbolPoints Failure',
  props<{ error: any }>()
);
