import { createAction, props } from '@ngrx/store';
import { SupplyEntity } from './supply.models';

export const initSupply = createAction('[Supply Page] Init');

export const loadSupplySuccess = createAction('[Supply/API] Load Supply Success', props<{ supply: SupplyEntity[] }>());

export const loadSupplyFailure = createAction('[Supply/API] Load Supply Failure', props<{ error: any }>());
