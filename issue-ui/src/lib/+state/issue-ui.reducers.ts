/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { createReducer, on, Action } from '@ngrx/store';
import { initialIssueUIState, IssueUIState } from './issue-ui.states';
import { LoadIssues, LoadIssuesSuccess, LoadIssueDefinitions, LoadIssueDefinitionsSuccess, LoadIssuesFailed } from './issue-ui.actions';

const loadIssuesReducer = createReducer(
  initialIssueUIState,
  on(LoadIssues, (state) => ({
    ...state,
  })),
  on(LoadIssueDefinitions, state => ({
    ...state
  })),
  on(LoadIssueDefinitionsSuccess, (state, { issueDefinitions }) => ({
    ...state,
    issueDefinitions
  })),
  on(LoadIssuesSuccess, (state, { issues, entityDisplayNames }) => ({
    ...state,
    issues,
    entityDisplayNames
  })),
  on(LoadIssuesFailed, state => ({
    ...state
  }))
);

export function reducerIssueUI(
  state: IssueUIState,
  action: Action
): IssueUIState {
  return loadIssuesReducer(state, action);
}

