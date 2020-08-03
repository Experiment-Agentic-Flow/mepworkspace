import { WbsDto, WbsTypeDto } from '@hcworkspace/twine-persist';

export class Attribute {
  wbsType: WbsTypeDto;
  included: boolean = false;
  wbsTypeHierarchy: WbsTypeDto[] = [];
  drilledWbsItems: WbsDto[] = [];
  wbsItemsList: WbsDto[] = [];
  expanded: boolean = false;

  constructor (topWbsType: WbsTypeDto = undefined, allWbsTypes: WbsTypeDto[] = undefined, allWbsDtos: WbsDto[] = undefined) {
    if (topWbsType && allWbsTypes) {
      this.wbsType = topWbsType;
      this.wbsTypeHierarchy = Attribute.getWbsTypeHierarchy(topWbsType, allWbsTypes);

      if (this.wbsTypeHierarchy.length >= 1 && allWbsDtos) {
        let topLevelWbsTypeId = this.wbsTypeHierarchy[0].id;
        this.wbsItemsList = allWbsDtos.filter( w => w.workBreakDownTypeId == topLevelWbsTypeId)
          .sort( (a, b) => {
            if (a.code > b.code) return 1; 
            else if (a.code < b.code) return -1;
            else if (a.name > b.name) return 1;
            else if (a.name < b.name) return -1;
            return 0;
          });
      }
    }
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