import { WbsType as WbsTypeVM } from './wbstype';
import { WbsDto } from '../dto/wbs';
import { FieldUtils } from 'libs/ecui/utils-common/src/lib/components/field/field-utils';
//import { WbsEntity } from '@hcworkspace/ecui/shared/cost-library/data-access';

export class Wbs {
  id: string;
  libraryId: string;
  code: string;
  name: string;
  keyQuantityType: string;
  unit: string;
  parentWorkBreakDownId: string;
  parent: Wbs;
  wbsType: WbsTypeVM;
  workBreakDownTypeId: string;
  rootWorkBreakDownTypeId: string;
  lastModified: Date;
  lastModifiedBy: string;

  // this is just to help cost library and estimate records to share certain code.
  get parentWbsItem(): Wbs { return this.parent }
  set parentWbsItem(value) { this.parent = value; }
  get parentWbsItemId(): string {return this.parentWorkBreakDownId }
  set parentWbsItemId(value) { this.parentWorkBreakDownId = value; }
  
  get isUnassigedWbsItem(): boolean { return ( ! this.code && ! this.name);}
  
  static fromDto(dto: WbsDto, systemWbsTypes: WbsTypeVM[]) {
    const vm = new Wbs();

    vm.loadFromDto(dto);

    //look up wbstype record
    vm.wbsType = systemWbsTypes.find(wt => wt.id === dto.workBreakDownTypeId);

    return vm;
  }

  static buildHierarchy(wbsTypes: WbsTypeVM[], wbses: Wbs[]) {
    const repositoryWbsItems = {};
    const repositoryWbsTypes = {};

    wbses.forEach(w => {
      repositoryWbsItems[w.id] = w;
    });

    wbsTypes.forEach(wt => {
      repositoryWbsTypes[wt.id] = wt;
    });

    wbses.forEach(wbs => {
      if (wbs.parentWorkBreakDownId) {
        //@ts-ignore
        wbs.parent = repositoryWbsItems[wbs.parentWorkBreakDownId]; //wbses.firstOrDefault(w => w.id === wbs.parentWorkBreakDownId);
      }

      // connect to the wbsType
      if (wbs.workBreakDownTypeId) {
        wbs.wbsType = repositoryWbsTypes[wbs.workBreakDownTypeId]; //wbsTypes.firstOrDefault(wt => wt.id === wbs.workBreakDownTypeId);
        if (wbs.wbsType) {
          if (!wbs.wbsType.wbses) wbs.wbsType.wbses = [];

          wbs.wbsType.wbses.push(wbs);
        } else {
          //console.log("non-existent wbsTypeId " + wbs.workBreakDownTypeId + " referenced by wbsItem with id " + wbs.id);
        }
      }
    });
  }

  loadFromDto(dto: WbsDto) {
    this.id = dto.id;
    this.libraryId = dto.libraryId;
    this.code = dto.code;
    this.name = dto.name;
    this.keyQuantityType = dto.keyQuantityType ?? "";
    this.unit = dto.unit ?? "";
    this.parentWorkBreakDownId = dto.parentWorkBreakDownId;
    this.workBreakDownTypeId = dto.workBreakDownTypeId;
    this.rootWorkBreakDownTypeId = dto.rootWorkBreakDownTypeId;
    this.lastModified = dto.lastModified;
    this.lastModifiedBy = dto.lastModifiedBy;
  }

  toDto(): WbsDto {
    const dto = new WbsDto();
    dto.id = this.id;
    dto.libraryId = this.libraryId;
    dto.code = this.code != undefined ? this.code.trim() : undefined;
    dto.name = this.name != undefined ? this.name.trim() : undefined;
    dto.keyQuantityType = this.keyQuantityType != undefined ? this.keyQuantityType.trim() : undefined;
    dto.unit = this.unit != undefined ? this.unit.trim() : undefined;

    dto.parentWorkBreakDownId = this.parentWorkBreakDownId;
    dto.workBreakDownTypeId = this.workBreakDownTypeId;
    dto.rootWorkBreakDownTypeId = this.rootWorkBreakDownTypeId;
    dto.lastModified = this.lastModified;
    return dto;
  }
}
