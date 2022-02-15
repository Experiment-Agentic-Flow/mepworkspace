import { BomModel } from '@hcworkspace/cxui/procurement-projects/model';
import { MyDistributor } from '@hcworkspace/shared/content/distributor/management/model';
import { createAction, props } from '@ngrx/store';

export const loadProjectDistributors = createAction(
  '[Projects] Load Distributors',
  (distributors: MyDistributor[]) => ({ distributors })
);

export const loadBoms = createAction('[Projects] Load Boms');

export const loadBomsSuccess = createAction('[Projects] Load Boms Success', props<{ boms: BomModel[] }>());

export const loadBomsFailure = createAction('[Projects] Load Boms Failure', props<{ errorMessage: any }>());
