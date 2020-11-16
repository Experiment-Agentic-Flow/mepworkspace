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

export const LoadUserPreferences = createAction('[HangersPrepare] LoadUserPreferences');

export const LoadUserPreferencesSuccess = createAction(
  '[HangersPrepare] LoadUserPreferencesSuccess',
  props<{ distributionProperties: any }>()
);

export const LoadFinshedWithoutIssues = createAction( //todo efenech
  '[HangersPrepare] LoadFinshedWithoutIssues'
);

export const LoadUserPreferencesFailure = createAction('[HangersPrepare] LoadUserPreferencesFailure');
