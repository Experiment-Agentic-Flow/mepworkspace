/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { IssueDefinition } from './../models/issue-definition';
import { Issue } from '../models/issue';

export interface IssueController {
  getIssues(page: number): Issue[];
  getIssueDefinitions(page: number): IssueDefinition[];

  onIssueClick(issue: Issue): void;
  onIssueDoubleClick(issue: Issue): void;
  onIssueDefinitionClick(issueDefinition: IssueDefinition): void;
  onIssueDefinitionDoubleClick(issueDefinition: IssueDefinition): void;
}
