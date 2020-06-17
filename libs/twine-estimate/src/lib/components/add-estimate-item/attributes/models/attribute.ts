// Rich, please double check which WbsTypeDto to use
//import { WbsTypeDto } from "libs/twine-persist/src/lib/wbses/models/wbstype.model";
//import { WbsDto } from "libs/twine-persist/src/lib/wbses/models/dto/wbs";
import { WbsDto, WbsTypeDto } from '@hcworkspace/twine-persist';

export class Attribute {

    constructor (topWbsType: WbsTypeDto = undefined, allWbsTypes: WbsTypeDto[] = undefined) {
      if (topWbsType && allWbsTypes) {
        this.wbsType = topWbsType;
        this.wbsTypeHierarchy = Attribute.getWbsTypeHierarchy(topWbsType, allWbsTypes);
      }
    }
  
    wbsType: WbsTypeDto;
    included: boolean = false;
    wbsTypeHierarchy: WbsTypeDto[] = [];
    drillWbs: WbsDto;
    drillWbsType: WbsTypeDto;
    drillWbsItems: WbsDto[] = [];
  
    get breadcrumb(): string {
      //TODO
      return "TODO: breadcrumb goes here";
    }
  
    drillTo(wbsType: WbsTypeDto) {
      //TODO
    }

    static getWbsTypeHierarchy(parent: WbsTypeDto, allWbsTypes: WbsTypeDto[]) : WbsTypeDto[] {
        let hierarchy: WbsTypeDto[] = [];
    
        while (parent) {
          parent = allWbsTypes.find( wt => wt.parentWorkBreakDownTypeId == parent.id);
          if (parent) {
            hierarchy.push(parent);
          }
        }
    
        return hierarchy;
    }
}