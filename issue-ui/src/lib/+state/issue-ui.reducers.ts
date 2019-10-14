/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { createReducer, on, Action } from '@ngrx/store';
import { initialIssueUIState, IssueUIState } from './issue-ui.states';
import { LoadIssues,
   LoadIssuesSuccess, LoadIssueDefinitions, LoadIssueDefinitionsSuccess, LoadIssuesNoContent, LoadEntityDisplayNames } from './issue-ui.actions';
import { EntityDisplayName } from '../models/entity-display-name';
import { UniqueIssue } from '../models/unique-issue';

export const loadIssuesReducer = createReducer(
  initialIssueUIState,
  on(LoadIssueDefinitionsSuccess, (state, {issueDefinitions}) => ({ ...state, issueDefinitions})),
  on(LoadIssuesSuccess, (state, { issueMap }) => {
    let issueId: number = Math.max(...state.issues.map(e => e.uniqueId), 0);

    const uniqueIssues: UniqueIssue[] = [...state.issues];
    const entityDisplayNames: EntityDisplayName[] = [...state.entityDisplayNames];

    issueMap.forEach(issue => {
      issueId++;
      entityDisplayNames.push({name: issue.displayName, issueId});
      uniqueIssues.push({...issue.issue, uniqueId: issueId});
    });

    return {
      ...state,
       entityDisplayNames,
       issues: uniqueIssues
    };
  })
);

export function reducerIssueUI(
  state: IssueUIState,
  action: Action
): IssueUIState {
  return loadIssuesReducer(state, action);
}

