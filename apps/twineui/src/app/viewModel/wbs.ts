import { WbsTypeVM } from "./wbstype";
import { WbsDto } from "../dto/wbs";

export class WbsVM {
    id: string;
    libraryId: string;
    code: string;
    name: string;
    quantity: string;
    unit: string;
    parentWorkBreakDownId: string;
    parent: WbsVM;
    wbsType: WbsTypeVM;
    isLocked?: boolean;
    pendingDelete?: boolean = false;
    pendingDuplicate?: boolean = false;
    levelNo: number;
    childrenLevels: WbsVM[] = [];
    workBreakDownTypeId: string;
    lastModified: Date;
    lastModifiedBy: string;

    loadFromDto(dto: WbsDto){
      this.id = dto.id;
      this.libraryId = dto.libraryId;
      this.code = dto.code;
      this.name = dto.name;
      this.quantity = dto.quantity;
      this.unit = dto.unit;
      this.parentWorkBreakDownId = dto.parentWorkBreakDownId;
      this.workBreakDownTypeId = dto.workBreakDownTypeId;
      this.lastModified = dto.lastModified;
      this.lastModifiedBy = dto.lastModifiedBy;
    }

    toDto(): WbsDto {
      const dto = new WbsDto();
      dto.id = this.id;
      dto.libraryId = this.libraryId;
      dto.code = this.code;
      dto.name = this.name;
      dto.quantity = this.quantity;
      dto.unit = this.unit;
      dto.parentWorkBreakDownId = this.parentWorkBreakDownId;
      dto.workBreakDownTypeId = this.workBreakDownTypeId;
      dto.lastModified = this.lastModified;
      dto.lastModifiedBy = this.lastModifiedBy;
      return dto;
    }

    static fromDto(dto: WbsDto, systemWbsTypes: WbsTypeVM[]) {
        let vm = new WbsVM();

        Object.assign(vm, dto);

        //look up wbstype record
        vm.wbsType = systemWbsTypes.find( wt => wt.id == dto.workBreakDownTypeId);

        return vm;
    }

    static buildHierarchy(wbses: WbsVM[]) {
        wbses.forEach(wbs => {
            if (wbs.parentWorkBreakDownId){
              //@ts-ignore
                wbs.parent = wbses.firstOrDefault(wt => wt.id === wbs.parentWorkBreakDownId);
              }
        });
    }

    get isNewParentWbs(): boolean {
      return this.id == undefined;
  }
}
