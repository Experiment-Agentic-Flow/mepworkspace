import { WbsDto, WbsTypeDto } from '@hcworkspace/ecui/work-breakdown-structures/data-access';
import { FieldUtils } from '@hcworkspace/ecui/utils-common';

// Renamed to WbsAttribute avoiding confusion w/ Attribute directive
export class WbsAttribute {
  wbsType: WbsTypeDto;
  included = false;
  wbsTypeHierarchy: WbsTypeDto[] = [];
  drilledWbsItems: WbsDto[] = [];
  wbsItemsList: WbsDto[] = [];
  expanded = false;

  constructor (topWbsType?: WbsTypeDto , allWbsTypes?: WbsTypeDto[], allWbsDtos?: WbsDto[]) {
    if (topWbsType && allWbsTypes) {
      this.wbsType = topWbsType;
      this.wbsTypeHierarchy = WbsAttribute.getWbsTypeHierarchy(topWbsType, allWbsTypes);

      if (this.wbsTypeHierarchy.length >= 1 && allWbsDtos) {
        const topLevelWbsTypeId = this.wbsTypeHierarchy[0].id;
        this.wbsItemsList = allWbsDtos.filter( w => w.workBreakDownTypeId === topLevelWbsTypeId)
          .sort(FieldUtils.compareCodeAndName);
      }
    }
  }

  static getWbsTypeHierarchy(parent: WbsTypeDto, allWbsTypes: WbsTypeDto[]) : WbsTypeDto[] {
    const hierarchy: WbsTypeDto[] = [];

      while (parent) {
        parent = allWbsTypes.find( wt => wt.parentWorkBreakDownTypeId === parent.id);
        if (parent) {
          hierarchy.push(parent);
        }
      }

      return hierarchy;
  }
}
