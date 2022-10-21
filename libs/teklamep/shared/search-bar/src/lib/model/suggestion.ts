/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

export interface Suggestion {
  value: string;
  displayValue?: string;
}

export interface SuggestionGroup {
  groupName: string;
  callFunction: (string: string) => void; //function called on selecting a value from this group
  values: Suggestion[];
}
