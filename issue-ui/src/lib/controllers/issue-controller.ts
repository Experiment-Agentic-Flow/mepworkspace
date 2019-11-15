/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { IssueDefinition } from './../models/issue-definition';
import { Issue } from '../models/issue';

export type SignalHandler = () => void;

export abstract class IssueController {
  abstract setReloadIssuesHandler(reloadSignal: SignalHandler);

  abstract getIssues(page: number): Issue[];
  abstract getIssueDefinitions(page: number): IssueDefinition[];

  abstract getAffectedEntityDisplayName(issue: Issue): string;

  abstract onClick(issue: Issue): void;
  abstract onDoubleClick(issue: Issue): void;
}
