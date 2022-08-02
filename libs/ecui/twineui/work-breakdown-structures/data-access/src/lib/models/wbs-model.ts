import { Wbs as WbsVM } from "./viewmodel/wbs";
import { WbsType as WbsTypeVM } from "./viewmodel/wbstype";
import { WbsHierarchyDto } from "./dto/wbshierarchy";
import { WbsTypeDto } from "./dto/wbstype";
import { Estimate } from "@hcworkspace/ecui/estimates/feature";
import { TextInputLogic } from "libs/ecui/ui-common/src/lib/components/textinput/logic/text-input-logic";
import { TextInputComponent } from "libs/ecui/ui-common/src/lib/components/textinput/textinput.component";

export class EditingWbsRow {
  static errorId = '';
  wbs: WbsVM;
  estimate: Estimate;
  editingWbsRowParent: EditingWbsRow;
  codeLogic: TextInputLogic = new TextInputLogic();
  nameLogic: TextInputLogic = new TextInputLogic();
  codeInput: TextInputComponent;
  nameInput: TextInputComponent;
  levelNo: number;
  isExpanded = false;
  isRowSelected: boolean;
  dirty = false;
  children: EditingWbsRow[] = [];
  isCreateSave: boolean = false;
  isUpdateSave: boolean = false;
  lastFocusElement: HTMLElement;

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
    return this.wbs == undefined || this.wbs.id == undefined;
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
    wbs.rootWorkBreakDownTypeId = this.wbs.wbsType.rootWorkBreakDownTypeId;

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

export class HierarchyLevel {
  nameLogic: TextInputLogic = new TextInputLogic();
  id: string;
  levelNo: number;
  get label(): string {
    return 'Hierarchy Level ' + this.levelNo;
  }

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

export class WbsSettingsVM {
  wbsHierarchy: WbsTypeVM;
  wbsTypes: WbsTypeVM[];
  allWbsTypes: WbsTypeVM[];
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
  //key: 'wbs'
};
