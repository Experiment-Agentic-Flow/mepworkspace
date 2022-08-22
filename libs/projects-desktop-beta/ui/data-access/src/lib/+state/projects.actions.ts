import { MyDistributor } from '@hcworkspace/shared/content/distributor/management/model';
import { createAction, props } from '@ngrx/store';

export const loadProjectDistributors = createAction(
  '[Procurement Projects] Load Distributors',
  (distributors: MyDistributor[]) => ({ distributors })
);

export const deleteProjectDistributor = createAction('[Procurement Projects] Delete Distributor', (relationshipId: string) => ({
  relationshipId,
}));

export const loadBoms = createAction('[Procurement Projects] Load Boms', (projectId: string) => ({ projectId }));

export const loadBomsFailure = createAction('[Procurement Projects] Load Boms Failure', props<{ errorMessage: any }>());

export const loadBomLinesSuccess = createAction('[Procurement Projects] Load Bom Lines Success');

export const bomUnloaded = createAction('[Procurement Projects] Bom Unloaded');