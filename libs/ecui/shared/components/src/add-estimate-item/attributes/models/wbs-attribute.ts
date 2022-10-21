import { WbsDto, WbsHierarchy } from '@hcworkspace/ecui/shared/work-breakdown-structures/data-access';
import { FieldUtils } from '@hcworkspace/ecui/utils-common';

// Renamed to WbsAttribute avoiding confusion w/ Attribute directive
export class WbsAttribute {
  wbsHierarchy: WbsHierarchy;
  included = false;
  drilledWbsItems: WbsDto[] = [];
  wbsItemsList: WbsDto[] = [];
  expanded = false;

  constructor (wbsHierarchy?: WbsHierarchy, allWbsDtos: WbsDto[] = []) { 
      if (wbsHierarchy) {
        this.wbsHierarchy = wbsHierarchy;

        const topLevelWbsTypeId = this.wbsHierarchy.wbsTypes.length > 0 ? this.wbsHierarchy.wbsTypes[0].id : "";
        this.wbsItemsList = allWbsDtos.filter( w => w.workBreakDownTypeId === topLevelWbsTypeId)
          .sort(FieldUtils.compareCodeAndName);
      }
  }
}
