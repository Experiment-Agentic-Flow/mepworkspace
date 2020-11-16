import { createAction, props } from '@ngrx/store';
import { Issue } from '../models/issue';
import { IssueDefinition } from '../models/issue-definition';

export const PollUploadModelStatus = createAction('[HangersPrepare] PollUploadModelStatus');

export const PollUploadModelStatusProgress = createAction(
  '[HangersPrepare] PollUploadModelStatusProgress',
  props<{ status: string }>()
);

export const PollUploadModelStatusCanceled = createAction('[HangersPrepare] PollUploadModelStatusCanceled');

export const PollUploadModelStatusSuccess = createAction('[HangersPrepare] PollUploadModelStatusSuccess');

export const PrepareDistributionIgnore = createAction('[HangersPrepare] PrepareDistributionIgnore');

export const PrepareDistributionSuccess = createAction('[HangersPrepare] PrepareDistributionSuccess');

export const PrepareDistributionFailure = createAction(
  '[HangersPrepare] PrepareDistributionFailure',
  props<{ issues: Issue[]; issueDefinitions: IssueDefinition[] }>()
);

export const LoadModelProperties = createAction('[HangersPrepare] LoadModelProperties');

export const LoadModelPropertiesSuccess = createAction(
  '[HangersPrepare] LoadModelPropertiesSuccess',
  props<{ distributionProperties: any }>()
);

export const LoadFinshedWithoutIssues = createAction( //todo efenech
  '[HangersPrepare] LoadFinshedWithoutIssues'
);

export const LoadModelPropertiesFailure = createAction('[HangersPrepare] LoadModelPropertiesFailure');
