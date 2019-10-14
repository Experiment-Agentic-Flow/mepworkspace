/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { createAction, props } from '@ngrx/store';
import { IssueDefinition } from '../models/issue-definition';
import { UniqueIssue } from '../models/unique-issue';
import { EntityDisplayName } from '../models/entity-display-name';
import { Issue } from '../..';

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


