import { createAction, props } from '@ngrx/store';
import { SupplyEntity } from './supply.models';
import { getSupplyEntities } from './supply.selectors';

export const initSupply = createAction('[Supply Page] Init');

export const loadSupplySuccess = createAction('[Supply/API] Load Supply Success', props<{ supply: SupplyEntity[] }>());

export const loadSupplyFailure = createAction('[Supply/API] Load Supply Failure', props<{ error: any }>());

export const addSupply = createAction('[Supply Page] Add', props<{ supply: SupplyEntity }>());

export const addSupplySuccess = createAction('[Supply/API] Add Supply Success', props<{ supply: SupplyEntity }>());

export const addSupplyFailure = createAction('[Supply/API] Add Supply Failure', props<{ error: any }>());

export const selectSupply = createAction('[Supply Page] Select', props<{ supplyId: string | number }>());

export const selectSupplySuccess = createAction('[Supply/API] Select Supply Success', props<{ supplyId: string | number }>());

export const selectSupplyFailure = createAction('[Supply/API] Select Supply Failure', props<{ error: any }>());
