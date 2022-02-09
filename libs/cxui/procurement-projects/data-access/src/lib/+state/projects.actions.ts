import { createAction, props } from '@ngrx/store';

export enum ProjectsActionTypes {
  ProjectDistributorDeleted ="[DistributorManagement] Project Distributor Deleted",
  ProjectDistributorDeleteSuccess = '[DistributorManagement] Project Distributor Delete Success',
  ProjectDistributorDeleteFailure = '[DistributorManagement] Project Distributor Delete Failure',
}

export const projectDistributorDeleted = createAction(
  ProjectsActionTypes.ProjectDistributorDeleted,
  props<{ relationshipId: string }>()
);
export const projectDistributorDeleteSuccess = createAction(
  ProjectsActionTypes.ProjectDistributorDeleteSuccess,
  props<{ relationshipId: string }>()
);
export const projectDistributorDeleteFailure = createAction(ProjectsActionTypes.ProjectDistributorDeleteFailure);
