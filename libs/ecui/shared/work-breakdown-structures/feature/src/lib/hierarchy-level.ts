import { TextInputLogic } from "@hcworkspace/ecui/ui-common";

export class HierarchyLevel {
  nameLogic: TextInputLogic = new TextInputLogic();
  id: string;
  levelNumber: number;

  get name() {
    return this.nameLogic.hasValue ? this.nameLogic.value.trim() : undefined;
  }
}
