/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

export interface LineGraphicsDialogConfig {
  color: string;
  patterns: string[];
  currentPattern: string;
  lineWeight: number;
  apply: () => void;
  discard: () => void;
  close: () => void;
}