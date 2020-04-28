/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { IssueDefinition } from './../models/issue-definition';
import { Issue } from '../models/issue';
import { EventEmitter } from '@angular/core';

export abstract class IssueController {
  issuesChanged: EventEmitter<void> = new EventEmitter();

  abstract getIssues(page: number): Issue[];
  abstract getIssueDefinitions(page: number): IssueDefinition[];

  abstract getAffectedEntityDisplayName(issue: Issue): string;

  abstract onClick(issue: Issue): void;
  abstract onDoubleClick(issue: Issue): void;
}
