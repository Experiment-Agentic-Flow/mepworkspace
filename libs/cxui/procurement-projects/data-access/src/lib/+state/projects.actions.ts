import { MyDistributor } from '@hcworkspace/shared/content/distributor/management/model';
import { createAction } from '@ngrx/store';

export const loadProjectDistributors = createAction(
  '[Projects] Load Distributors',
  (distributors: MyDistributor[]) => ({ distributors })
);

export const deleteProjectDistributor = createAction(
  '[Projects] Delete Distributor',
  (relationshipId: string) => ({ relationshipId })
);

// export const deleteProjectDistributorSuccess = createAction(
//   '[Projects] Delete Distributor Success',
//   (relationshipId: string) => ({ relationshipId })
// );

// export const deleteProjectDistributorFailure = createAction('[Projects] Delete Distributor Failure');
