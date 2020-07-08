import { Wbs as WbsVM } from './wbs';
import { WbsTypeDto , WbsTypeClients } from '@hcworkspace/twine-persist';
import { WbsTypeEntity } from '@hcworkspace/twine-persist';
import { WbsHierarchy } from './wbshierarchy';

export class WbsType {
    id: string;
    code: string;
    name: string;
    order: number;
    parentId: string; // Only need this if the hierarchy is not built at the service.
    parent: WbsType;
    rootWorkBreakDownTypeId: string;
    wbsHierarchy: WbsHierarchy;
    wbsHierarchyId: string;
    wbses: WbsVM[];
    isJobCostCategory: boolean;
    createdBy: string;
    lastModified: Date;
    created: Date;
    isOnline: boolean;
    lastModifiedBy: string;
    wbsTypeClient: WbsTypeClients;

  static fromDto(dto: WbsTypeDto | WbsTypeEntity): WbsType {
    const vm = new WbsType();

    vm.id = dto.id;
    vm.code = dto.code;
    vm.isJobCostCategory = dto.isJobCostCategory;
    vm.name = dto.name;
    vm.order = dto.order;
    vm.parentId = dto.parentWorkBreakDownTypeId;
    vm.rootWorkBreakDownTypeId = dto.rootWorkBreakDownTypeId;
    vm.wbsHierarchyId = dto.wbsHierarchyId;
    vm.created = dto.created;
    vm.isOnline = dto.isOnline;
    vm.lastModified = dto.lastModified;
    vm.createdBy = dto.createdBy;
    vm.lastModifiedBy = dto.lastModifiedBy;
    vm.wbsTypeClient = dto.wbsTypeClient

    //vm.wbses = ???

    return vm;
  }

  static buildHierarchy(wbsTypes: WbsType[]) {
    wbsTypes.forEach(wbsType => {
      if (wbsType.parentId) {
        //@ts-ignore
        wbsType.parent = wbsTypes.firstOrDefault(wt => wt.id === wbsType.parentId);
      }
    });
  }
}
