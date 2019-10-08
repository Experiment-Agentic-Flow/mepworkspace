/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { createAction, props } from '@ngrx/store';
import { Issue } from '../..';
import { IssueDefinition } from '../models/issue-definition';

/**
 * Issue actions
 */
export const LoadIssues = createAction(
    'LoadIssues',
    props<{page: number}>()
);

export const LoadIssuesFailed = createAction(
    'LoadIssuesFailed'
);

export const LoadIssuesSuccess = createAction(
    'LoadIssuesSuccess',
     props<{issues: Issue[]}>()
);

/**
 * IssueDefinitions actions
 */

export const LoadIssueDefinitions = createAction(
    'LoadIssueDefinitions'
);

export const LoadIssueDefinitionsFailed = createAction(
    'LoadIssueDefinitionsFailed'
);

export const LoadIssueDefinitionsSuccess = createAction(
    'LoadIssueDefinitionsSuccess',
    props<{issueDefinitions: IssueDefinition[]}>()
);


