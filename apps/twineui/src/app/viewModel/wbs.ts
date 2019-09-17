import { WbsTypeVM } from './wbstype';
import { WbsDto } from '../dto/wbs';
import { WbsEntity } from '@hcworkspace/twine-persist';
import { TextInputLogic } from 'libs/twine-libraries/src/lib/common/textinput/TextInputLogic';
import { TextInputComponent } from 'libs/twine-libraries/src/lib/common/textinput/TextInputComponent';

export class WbsVM {
  id: string;
  libraryId: string;
  code: TextInputLogic = new TextInputLogic();
  name: TextInputLogic = new TextInputLogic();
  quantity: string;
  unit: string;
  parentWorkBreakDownId: string;
  parent: WbsVM;
  wbsType: WbsTypeVM;
  isLocked?: boolean;
  pendingDelete?: boolean = false;
  pendingDuplicate?: boolean = false;
  levelNo: number;
  codeInput: TextInputComponent;
  descriptionInput: TextInputComponent;
  childrenLevels: WbsVM[] = [];
  workBreakDownTypeId: string;
  lastModified: Date;
  lastModifiedBy: string;
  pendingEdit?: boolean = false;
  isExpanded: boolean = false;
  isOnline: boolean;

  get wbsHasError(): boolean {
    return (this.code != null && this.code.hasError) || (this.name != null && this.name.hasError);
  }

  loadFromDto(dto: WbsDto | WbsEntity) {
    this.id = dto.id;
    this.libraryId = dto.libraryId;
    this.code.setInitialValue(dto.code);
    this.name.setInitialValue(dto.name);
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
    dto.code = this.code != null && this.code.value != null ? this.code.value.trim() : undefined;
    dto.name = this.name != null && this.name.value != null ? this.name.value.trim() : undefined;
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
    vm.wbsType = systemWbsTypes.find(wt => wt.id == dto.workBreakDownTypeId);

    return vm;
  }

  static buildHierarchy(wbses: WbsVM[]) {
    wbses.forEach(wbs => {
      if (wbs.parentWorkBreakDownId) {
        //@ts-ignore
        wbs.parent = wbses.firstOrDefault(wt => wt.id === wbs.parentWorkBreakDownId);
      }
    });
  }

  get isNewParentWbs(): boolean {
    return this.id == null;
  }
}
