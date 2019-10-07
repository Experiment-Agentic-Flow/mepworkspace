/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { createSelector, createFeatureSelector } from '@ngrx/store';
import { IssueUIState } from './issue-ui.states';

export const getIssueUiState = createFeatureSelector<IssueUIState>('IssueUi');

export const getIssueUi = createSelector(
  getIssueUiState,
  (state: IssueUIState) => ({
    issueDefinitions: state.issueDefinitions,
    issues: state.issues
  })
);
