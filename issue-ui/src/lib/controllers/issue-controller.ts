/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { IssueDefinition } from './../models/issue-definition';
import { Issue } from '../models/issue';

export interface IssueController {
  getIssues(page: number): Issue[];
  getIssueDefinitions(page: number): IssueDefinition[];

  getAffectedEntityDisplayName(issue: Issue): string;

  onClick(issue: Issue): void;
  onDoubleClick(issue: Issue): void;
}
