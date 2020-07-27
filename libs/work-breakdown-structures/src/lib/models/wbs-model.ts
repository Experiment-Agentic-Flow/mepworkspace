import { Wbs as WbsVM } from "libs/work-breakdown-structures/src/lib/models/viewmodel/wbs";
import { TextInputLogic, TextInputComponent } from "@hcworkspace/twine-libraries";
import { WbsType as WbsTypeVM } from "libs/work-breakdown-structures/src/lib/models/viewmodel/wbstype";
import { WbsHierarchyDto } from "@hcworkspace/twine-persist";
import { WbsTypeDto } from "@hcworkspace/twine-persist";
import { Estimate } from "@hcworkspace/twine-estimate";

export class EditingWbsRow {
  wbs: WbsVM;
  estimate: Estimate;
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
  name: TextInputLogic;
  index: number; // 0 based
  label: string;
  code: string;

  get id(): string {
    return 'wbsType' + this.index;
  }
}

export class WbsSettingsVM {
  wbsTypeData: WbsTypeVM;
  wbsHierarchies: WbsTypeVM[];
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
