import { BomModel } from '@hcworkspace/sxui/procurement-projects/model';
import { MyDistributor } from '@hcworkspace/shared/content/distributor/management/model';
import { createAction, props } from '@ngrx/store';

export const loadProjectDistributors = createAction(
  '[Projects] Load Distributors',
  (distributors: MyDistributor[]) => ({ distributors })
);

export const deleteProjectDistributor = createAction('[Projects] Delete Distributor', (relationshipId: string) => ({
  relationshipId,
}));

// export const deleteProjectDistributorSuccess = createAction(
//   '[Projects] Delete Distributor Success',
//   (relationshipId: string) => ({ relationshipId })
// );

// export const deleteProjectDistributorFailure = createAction('[Projects] Delete Distributor Failure');

export const loadBoms = createAction('[Projects] Load Boms', (projectId: string) => ({ projectId }));

export const loadBomsSuccess = createAction('[Projects] Load Boms Success', props<{ boms: BomModel[] }>());

export const loadBomsFailure = createAction('[Projects] Load Boms Failure', props<{ errorMessage: any }>());

export const loadBomLinesSuccess = createAction('[Projects] Load Bom Lines Success');