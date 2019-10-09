/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { createAction, props } from '@ngrx/store';
import { IssueDefinition } from '../models/issue-definition';
import { UniqueIssue } from '../models/unique-issue';
import { EntityDisplayName } from '../models/entity-display-name';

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
     props<{issues: UniqueIssue[], entityDisplayNames: EntityDisplayName[] }>()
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


