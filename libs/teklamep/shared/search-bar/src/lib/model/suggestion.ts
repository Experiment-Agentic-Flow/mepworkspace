/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

export interface Suggestion {
  value: string;
  displayValue?: string;
}

export interface SuggestionGroup {
  groupName: string;
  groupProperty: string;
  values: Suggestion[];
}
