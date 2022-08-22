import { MyDistributor } from '@hcworkspace/shared/content/distributor/management/model';
import { createAction, props } from '@ngrx/store';

export const loadProjectDistributors = createAction(
  '[Procurement Projects] Load Distributors',
  (distributors: MyDistributor[]) => ({ distributors })
);

export const deleteProjectDistributor = createAction('[Procurement Projects] Delete Distributor', (relationshipId: string) => ({
  relationshipId,
}));
