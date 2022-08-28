import { Wbs as WbsVM } from './wbs';
import { WbsTypeDto, WbsTypeClients } from '../dto/wbstype';
import { WbsHierarchy } from './wbshierarchy';
//import { WbsTypeEntity } from '@twineworkspace/twineui/cost-library/data-access';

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
  createdById: string;
  created: Date;
  lastModifiedBy: string;
  lastModifiedById: string;
  lastModified: Date;

  isOnline: boolean;
  wbsTypeClient: WbsTypeClients;
  clientId: string;

  // deal with naming misalignment
  get parentWorkBreakDownTypeId() { return this.parentId; }
  set parentWorkBreakDownTypeId(value) { this.parentId = value;}
  
  get isHierarchyWbsType(): boolean {
    return ! this.parentId;
    // TODO: someday soon
    //return this.id == this.rootWorkBreakDownTypeId
  }

  constructor(id = "", code = "", name = "") {
      this.isJobCostCategory = false;
      this.wbses = [];
      if (id != undefined)
        this.id = id;

      if (code != undefined)
          this.code = code;

      if (name != undefined)
          this.name = name;
  }

  static fromDto(dto: WbsTypeDto): WbsType {
    const vm = new WbsType();

    vm.id = dto.id;
    vm.code = dto.code;
    vm.isJobCostCategory = dto.isJobCostCategory;
    vm.name = dto.name;
    vm.order = dto.order;
    vm.parentId = dto.parentWorkBreakDownTypeId;
    vm.rootWorkBreakDownTypeId = dto.rootWorkBreakDownTypeId;
    vm.wbsHierarchyId = dto.wbsHierarchyId;
    vm.isOnline = dto.isOnline;

    vm.createdBy = dto.createdBy;
    vm.createdById = dto.createdById;
    vm.created = dto.created;
    vm.lastModifiedBy = dto.lastModifiedBy;
    vm.lastModifiedById = dto.lastModifiedById;
    vm.lastModified = dto.lastModified;
    
    vm.wbsTypeClient = dto.wbsTypeClient
    vm.clientId = dto.clientId;

    return vm;
  }

  toDto(): WbsTypeDto {
    const dto = new WbsTypeDto();

    dto.id = this.id;
    dto.code = this.code;
    dto.isJobCostCategory = this.isJobCostCategory;
    dto.name = this.name;
    dto.order = this.order;
    dto.parentWorkBreakDownTypeId = this.parentWorkBreakDownTypeId;
    dto.rootWorkBreakDownTypeId = this.rootWorkBreakDownTypeId;
    dto.wbsHierarchyId = this.wbsHierarchyId;
    dto.isOnline = this.isOnline;

    dto.createdBy = this.createdBy;
    dto.createdById = this.createdById;
    dto.created = this.created;
    dto.lastModifiedBy = this.lastModifiedBy;
    dto.lastModifiedById = this.lastModifiedById;
    dto.lastModified = this.lastModified;

    dto.wbsTypeClient = this.wbsTypeClient
    dto.clientId = this.clientId;

    return dto;
  }

  static connectWbsTypes(wbsTypes: WbsType[]) {
    wbsTypes.forEach(wbsType => {
      if (wbsType.parentId) {
        //@ts-ignore
        wbsType.parent = wbsTypes.firstOrDefault(wt => wt.id === wbsType.parentId);
      }
    });
  }
}
