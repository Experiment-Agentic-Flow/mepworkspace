/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { createReducer, on, Action, createFeatureSelector, createSelector } from '@ngrx/store';
import { initialIssueUIState, IssueUIState } from './issue-ui.states';
import { LoadIssues, LoadIssuesSuccess } from './issue-ui.actions';

const loadIssuesReducer = createReducer(
  initialIssueUIState,
  on(LoadIssues, state => ({
    ...state
  })),
  on(LoadIssuesSuccess, (state, { issues, issueDefinitions }) => ({
    ...state,
    issues,
    issueDefinitions
  }))
);

export function reducerIssueUI(
  state: IssueUIState,
  action: Action
): IssueUIState {
  return loadIssuesReducer(state, action);
}

