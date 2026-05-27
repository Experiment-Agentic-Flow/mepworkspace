import { WbsHierarchy, WbsType } from "@hcworkspace/ecui/shared/work-breakdown-structures/data-access";

export class WbsHierarchySettings {
  wbsHierarchy: WbsHierarchy;
  wbsTypes: WbsType[];
  allWbsTypes: WbsType[];
  lastModified: Date;
  lastModifiedBy: string;
}
