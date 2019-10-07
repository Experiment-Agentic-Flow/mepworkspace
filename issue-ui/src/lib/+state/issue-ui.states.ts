/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Issue } from '../models/issue';
import { IssueDefinition } from '../models/issue-definition';

/*
    IssueUIState interface
*/
export interface IssueUIState {
    issues: Issue[];
    issueDefinitions: IssueDefinition[];
}

/*
    Initial IssueUIState
*/
export const initialIssueUIState: IssueUIState = {
    issues: [],
    issueDefinitions: [],
};
