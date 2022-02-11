import { createAction } from '@ngrx/store';
import { MyDistributor } from '@hcworkspace/shared/content/distributor/management/model';

export const loadProjectDistributors = createAction(
  '[Projects] Load Distributors',
  (distributors: MyDistributor[]) => ({ distributors })
);
