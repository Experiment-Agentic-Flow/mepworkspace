// TODO: rename this file, it is not a useful name.  And probably relocate it to closer to those who us it

import { WbsHierarchy, WbsItem } from "@hcworkspace/ecui/shared/work-breakdown-structures/data-access";
import { WbsType } from "@hcworkspace/ecui/shared/work-breakdown-structures/data-access"
import { WbsHierarchyDto } from "@hcworkspace/ecui/shared/work-breakdown-structures/data-access";
import { WbsTypeDto } from "@hcworkspace/ecui/shared/work-breakdown-structures/data-access";
import { TextInputLogic } from "@hcworkspace/ecui/ui-common";
import { TextInputComponent } from "@hcworkspace/ecui/ui-common";
import { AutoCompleteComponent } from "@hcworkspace/ecui/ui-common";

export class EditingWbsRow {
  static errorId = '';
  wbs: WbsItem;
  editingWbsRowParent: EditingWbsRow;
  codeLogic: TextInputLogic = new TextInputLogic();
  nameLogic: TextInputLogic = new TextInputLogic();
  keyQuantityTypeLogic: TextInputLogic = new TextInputLogic();
  unitLogic: TextInputLogic = new TextInputLogic();
  codeInput: TextInputComponent;
  nameInput: TextInputComponent;
  keyQuantityTypeAutoComplete: AutoCompleteComponent;
  unitAutoComplete: AutoCompleteComponent;
  levelNumber: number;
  isExpanded = false;
  isRowSelected: boolean;
  dirty = false;
  children: EditingWbsRow[] = [];
  isCreateSaving: boolean = false;
  isUpdateSaving: boolean = false;
  lastFocusElement: HTMLElement;
  isNewWbsRow: boolean = false;

  constructor(wbsItem: WbsItem) {
    this.wbs = wbsItem;
    this.codeLogic.setInitialValue(wbsItem.code);
    this.nameLogic.setInitialValue(wbsItem.name);
    this.unitLogic.setInitialValue(wbsItem.unit);
    this.keyQuantityTypeLogic.setInitialValue(wbsItem.keyQuantityType);
  }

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

  get keyQuantityType(): string {
    if (this.keyQuantityTypeLogic.hasValue) {
      return this.keyQuantityTypeLogic.value.trim();
    }

    return '';
  }

  get unit(): string {
    if (this.unitLogic.hasValue) {
      return this.unitLogic.value.trim();
    }

    return '';
  }

  get wbsHasError(): boolean {
    return this.codeLogic.hasError || this.nameLogic.hasError || this.unitLogic.hasError || this.keyQuantityTypeLogic.hasError;
  }

  applyChanges() {
    let wbsItem = this.wbs;
    wbsItem.code = this.code;
    wbsItem.name = this.name;
    wbsItem.unit = this.unit ?? "";
    wbsItem.keyQuantityType = this.keyQuantityType ?? "";
    wbsItem.rootWorkBreakDownTypeId = wbsItem.wbsType?.rootWorkBreakDownTypeId;

    if (this.editingWbsRowParent) {
      wbsItem.parentWbsItem = this.editingWbsRowParent.wbs;
    }
  }

  setFocusOnErrorElement() {
    setTimeout(() => {
      if (this.codeLogic.hasError && this.codeInput) {
        this.codeInput.input.nativeElement.focus();
      }
      else if (this.nameLogic.hasError && this.nameInput) {
        this.nameInput.input.nativeElement.focus();
      }
      else if (this.unitLogic.hasError && this.unitAutoComplete) {
        this.unitAutoComplete.searchTextInput.input.nativeElement.focus();
      }
      else if (this.keyQuantityTypeLogic.hasError && this.keyQuantityTypeAutoComplete) {
        this.keyQuantityTypeAutoComplete.searchTextInput.input.nativeElement.focus();
      }
    });
  }
}

export class HierarchyLevel {
  nameLogic: TextInputLogic = new TextInputLogic();
  id: string;
  levelNumber: number;

  get name() {
    return this.nameLogic.hasValue ? this.nameLogic.value.trim() : undefined;
  }
}

export class WbsCreateHierarchyLevel {
  nameLogic: TextInputLogic;
  index: number; // 0 based
  label: string;
  code: string;

  get id(): string {
    return 'wbsType' + this.index;
  }
}

export class WbsHierarchySettings {
  wbsHierarchy: WbsHierarchy;
  wbsTypes: WbsType[];
  allWbsTypes: WbsType[];
  lastModified: Date;
  lastModifiedBy: string;
}

export const WbsCreationComponentConsts = {
  maxLengths: {
    wbsHierarchyName: WbsHierarchyDto.constraints.name.maxLength,
    wbsTypeName: WbsTypeDto.constraints.name.maxLength,
    numberOfHierarchyLevels: WbsHierarchyDto.constraints.wbsTypes.maxNumberOf
  },
  minLengths: {
    wbsHierarchyName: WbsHierarchyDto.constraints.name.minLength,
    wbsTypeName: WbsTypeDto.constraints.name.minLength,
    numberOfHierarchyLevels: 1
  }
};
