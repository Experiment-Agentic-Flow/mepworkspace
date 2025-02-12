import { FieldUtils } from '@hcworkspace/ecui/utils-common';
import { WbsHierarchy, WbsItem } from '@hcworkspace/ecui/shared/work-breakdown-structures/data-access';

// Renamed to WbsAttribute avoiding confusion w/ Attribute directive
export class WbsAttribute {
  wbsHierarchy: WbsHierarchy;
  included = false;
  drilledWbsItems: WbsItem[] = [];
  wbsItemsList: WbsItem[] = [];
  expanded = false;

  constructor (wbsHierarchy?: WbsHierarchy) { 
      if (wbsHierarchy) {
        this.wbsHierarchy = wbsHierarchy;

        this.wbsItemsList = this.wbsHierarchy.wbsTypes[0].wbsItems
          .sort(FieldUtils.compareCodeAndName);
      }
  }
}
