import { ChangeHistoryRowEntry } from './change-history-row-entry';

export class ChangeHistoryRowSection {
  headerText: string;
  entries: ChangeHistoryRowEntry[];

  constructor(headerText = '') {
    this.entries = [];
    this.headerText = headerText;
  }
}
