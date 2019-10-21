/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { createAction, props } from '@ngrx/store';
import { IssueDefinition } from '../models/issue-definition';
import { Issue } from '../..';
import { DisplayIssue } from '../models/display-issue';

/**
 * Issue actions
 */
export const LoadIssues = createAction(
    'LoadIssues',
    props<{page: number}>()
);

export const LoadEntityDisplayNames = createAction(
    'LoadEntityDisplayNames',
    props<{issues: Issue[]}>()
);

export const LoadIssuesNoContent = createAction(
    'LoadIssuesNoContent'
);

export const LoadIssuesSuccess = createAction(
    'LoadIssuesSuccess',
     props<{ issueMap: {issue: Issue, displayName: string}[] }>()
);

/**
 * IssueDefinitions actions
 */

export const LoadIssueDefinitions = createAction(
    'LoadIssueDefinitions'
);

export const LoadIssueDefinitionsNoContent = createAction(
    'LoadIssueDefinitionsNoContent'
);

export const LoadIssueDefinitionsSuccess = createAction(
    'LoadIssueDefinitionsSuccess',
    props<{issueDefinitions: IssueDefinition[]}>()
);


export const OnDisplayIssueDoubleClick = createAction(
    'OnDisplayIssueDoubleClick',
    props<{displayIssue: DisplayIssue}>()
);

export const OnDisplayIssueDoubleClickCompleted = createAction(
    'OnDisplayIssueDoubleClickCompleted'
);

export const OnDisplayIssueClick = createAction(
    'OnDisplayIssueClick',
    props<{displayIssue: DisplayIssue}>()
);

export const OnDisplayIssueClickCompleted = createAction(
    'OnDisplayIssueClickCompleted'
);
