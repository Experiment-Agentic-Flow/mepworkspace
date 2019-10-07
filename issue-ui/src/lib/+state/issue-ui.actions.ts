/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { createAction, props } from '@ngrx/store';
import { Issue } from '../..';
import { IssueDefinition } from '../models/issue-definition';


export const LoadIssues = createAction('LoadIssues');

export const LoadIssuesSuccess = createAction(
    'LoadIssuesSuccess',
     props<{issues: Issue[], issueDefinitions: IssueDefinition[]}>()
);
