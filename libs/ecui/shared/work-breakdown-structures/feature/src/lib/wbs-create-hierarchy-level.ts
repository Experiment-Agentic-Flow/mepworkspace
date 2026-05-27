import { TextInputLogic } from "@hcworkspace/ecui/ui-common";

export class WbsCreateHierarchyLevel {
  nameLogic: TextInputLogic;
  index: number; // 0 based
  label: string;
  code: string;

  get id(): string {
    return 'wbsType' + this.index;
  }
}
