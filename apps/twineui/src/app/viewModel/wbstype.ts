import { WbsVM } from './wbs';
import { WbsTypeDto } from 'libs/twine-persist/src/lib/wbses/models/wbstype.model';
import { WbsTypeEntity } from '@hcworkspace/twine-persist';
import { WbsHierarchyVM as WbsHierarchy } from "../viewModel/wbshierarchy";

export class WbsTypeVM {
    id: string;
    code: string;
    name: string;
    order: number;
    parentId: string; // Only need this if the hierarchy is not built at the service.
    parent: WbsTypeVM;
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

  static fromDto(dto: WbsTypeDto | WbsTypeEntity): WbsTypeVM {
    const vm = new WbsTypeVM();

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

    //vm.wbses = ???

    return vm;
  }

  static buildHierarchy(wbsTypes: WbsTypeVM[]) {
    wbsTypes.forEach(wbsType => {
      if (wbsType.parentId) {
        //@ts-ignore
        wbsType.parent = wbsTypes.firstOrDefault(wt => wt.id === wbsType.parentId);
      }
    });
  }
}
