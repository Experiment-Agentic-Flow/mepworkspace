/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

export interface DisplayIssue {
  type: IssueType;
  name: string;
  longName: string;
  description: string;
  affectedEntities: string;
}

export enum IssueType {
  Error = 1,
  Warning,
  Information
}
