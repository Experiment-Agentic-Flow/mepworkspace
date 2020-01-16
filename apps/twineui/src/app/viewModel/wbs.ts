import { WbsTypeVM } from './wbstype';
import { WbsDto } from '../dto/wbs';
import { WbsEntity } from '@hcworkspace/twine-persist';
import { TextInputLogic } from 'libs/twine-libraries/src/lib/common/textinput/TextInputLogic';
import { TextInputComponent } from 'libs/twine-libraries/src/lib/common/textinput/TextInputComponent';
import { Injectable } from '@angular/core';
import { Subject } from 'rxjs';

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
  workBreakDownTypeId: string;
  lastModified: Date;
  lastModifiedBy: string;

  loadFromDto(dto: WbsDto | WbsEntity) {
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
    dto.code = this.code != null ? this.code.trim() : undefined;
    dto.name = this.name != null ? this.name.trim() : undefined;
    dto.quantity = this.quantity;
    dto.unit = this.unit;
    dto.parentWorkBreakDownId = this.parentWorkBreakDownId;
    dto.workBreakDownTypeId = this.workBreakDownTypeId;
    dto.lastModified = this.lastModified;
    return dto;
  }

  static fromDto(dto: WbsDto, systemWbsTypes: WbsTypeVM[]) {
    let vm = new WbsVM();

    Object.assign(vm, dto);

    //look up wbstype record
    vm.wbsType = systemWbsTypes.find(wt => wt.id == dto.workBreakDownTypeId);

    return vm;
  }

  static buildHierarchy(wbsTypes: WbsTypeVM[], wbses: WbsVM[]) {
    let repositoryWbsItems = {};
    let repositoryWbsTypes = {};

    wbses.forEach(w => {
      repositoryWbsItems[w.id] = w;
    });
    
    wbsTypes.forEach(wt => {
      repositoryWbsTypes[wt.id] = wt;
    });
    
    wbses.forEach(wbs => {
      if (wbs.parentWorkBreakDownId) {
        //@ts-ignore
        wbs.parent = repositoryWbsItems[wbs.parentWorkBreakDownId];//wbses.firstOrDefault(w => w.id === wbs.parentWorkBreakDownId);
      }

      // connect to the wbsType
      if (wbs.workBreakDownTypeId) {
        wbs.wbsType = repositoryWbsTypes[wbs.workBreakDownTypeId];//wbsTypes.firstOrDefault(wt => wt.id === wbs.workBreakDownTypeId);
        if (wbs.wbsType) {
          if (!wbs.wbsType.wbses)
            wbs.wbsType.wbses = [];

          wbs.wbsType.wbses.push(wbs);
        } else {
          //console.log("non-existent wbsTypeId " + wbs.workBreakDownTypeId + " referenced by wbsItem with id " + wbs.id);
        }
      }
    });

  }
}

export class EditingWbsRow {
  wbs: WbsVM;
  editingWbsRowParent: EditingWbsRow;
  codeLogic: TextInputLogic = new TextInputLogic();
  nameLogic: TextInputLogic = new TextInputLogic();
  codeInput: TextInputComponent;
  nameInput: TextInputComponent;
  levelNo: number;
  isExpanded: boolean = false;
  isRowSelected: boolean;
  dirty: boolean = false;
  children: EditingWbsRow[] = [];
  isCreateSave: boolean;
  lastFocusElement: HTMLElement;
  static errorId: string = '';

  get code(): string {
    if (this.codeLogic.hasValue) {
      return this.codeLogic.value.trim();
    }

    return '';
  }

  get name(): string {
    if (this.nameLogic.hasValue) {
      return this.nameLogic.value.trim();
    }

    return '';
  }

  get isNewParentWbs(): boolean {
    return this.wbs == null || this.wbs.id == null;
  }

  get wbsHasError(): boolean {
    return this.codeLogic.hasError || this.nameLogic.hasError;
  }

  static fromWbsVM(wbs: WbsVM): EditingWbsRow {
    let editingWbsRow: EditingWbsRow;

    if (wbs) {
      editingWbsRow = new EditingWbsRow();
      editingWbsRow.wbs = wbs;
      editingWbsRow.codeLogic.setInitialValue(wbs.code);
      editingWbsRow.nameLogic.setInitialValue(wbs.name);
    }

    return editingWbsRow;
  }

  toWbsVM(): WbsVM {
    let wbs = new WbsVM();

    wbs = this.wbs;
    wbs.code = this.code;
    wbs.name = this.name;

    if (this.editingWbsRowParent) {
      wbs.parent = this.editingWbsRowParent.toWbsVM();
    }

    return wbs;
  }

  setFocusOnErrorElement() {
    setTimeout(() => {
      if (this.codeLogic.hasError && this.codeInput) {
        this.codeInput.input.nativeElement.focus();
      }
      else if (this.nameLogic.hasError && this.nameInput) {
        this.nameInput.input.nativeElement.focus();
      }
    });
  }
}
