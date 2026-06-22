import { DisplayCategory } from "@hcworkspace/ecui/utils-common";

export class InsertColumnManager {
  displayCategories: DisplayCategory[] = [];
  disabledMembers: string[] = [];
  hiddenMembers: string[] = [];
  insertedCallback: (selected: any[]) => void;
}
