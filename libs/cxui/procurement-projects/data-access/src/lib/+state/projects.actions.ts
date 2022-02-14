import { MyDistributor } from '@hcworkspace/shared/content/distributor/management/model';
import { createAction } from '@ngrx/store';

export const loadProjectDistributors = createAction(
  '[Projects] Load Distributors',
  (distributors: MyDistributor[]) => ({ distributors })
);

export const projectDistributorDeleted = createAction(
  '[Projects] Distributor Deleted',
  (relationshipId: string) => ({ relationshipId })
);

// export const projectDistributorDeleteSuccess = createAction(
//   '[Projects] Distributor Delete Success',
//   (relationshipId: string) => ({ relationshipId })
// );

// export const projectDistributorDeleteFailure = createAction('[Projects] Distributor Delete Failure');
