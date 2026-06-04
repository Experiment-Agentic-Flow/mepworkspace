import { DisplayCategory } from '@hcworkspace/ecui/utils-common';

export class InsertColumnManager {
  displayCategories: DisplayCategory[] = [];
  disabledMembers: string[] = [];
  insertedCallback: (selected: any[]) => void;
}
