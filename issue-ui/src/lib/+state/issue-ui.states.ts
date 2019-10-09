/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { IssueDefinition } from '../models/issue-definition';
import { UniqueIssue } from '../models/unique-issue';
import { EntityDisplayName } from '../models/entity-display-name';

/*
    IssueUIState interface
*/
export interface IssueUIState {
    issues: UniqueIssue[];
    issueDefinitions: IssueDefinition[];
    entityDisplayNames: EntityDisplayName[];
}

/*
    Initial IssueUIState
*/
export const initialIssueUIState: IssueUIState = {
    issues: [],
    entityDisplayNames: [],
    issueDefinitions: [],
};
