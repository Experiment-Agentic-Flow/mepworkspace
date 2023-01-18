import { Wbs as WbsVM } from "./viewmodel/wbs";
import { WbsType as WbsTypeVM } from "./viewmodel/wbstype";
import { WbsHierarchyDto } from "./dto/wbshierarchy";
import { WbsTypeDto } from "./dto/wbstype";
import { Estimate } from "@hcworkspace/ecui/shared/estimates/feature";
import { TextInputLogic } from "libs/ecui/ui-common/src/lib/components/textinput/logic/text-input-logic";
import { TextInputComponent } from "libs/ecui/ui-common/src/lib/components/textinput/textinput.component";
import { AutoCompleteComponent } from "@hcworkspace/ecui/ui-common";
import { KeyQuantityType } from "libs/ecui/shared/keyquantitytypes/data-access/src/lib/models/viewmodel/keyquantitytype";

export class EditingWbsRow {
  static errorId = '';
  wbs: WbsVM;
  estimate: Estimate;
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
  keyQuantityTypes: KeyQuantityType[];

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

  
  // get keyQuantityTypeId(): string {
  //   if (this.wbs.keyQuantityType) {
  //     return this.wbs.keyQuantityType;
  //   }
  //   return '';
  // }

  // To get key quantity name from id
  keyQuantityTypeName(id: string): string {
    let keyQuantityType = this.keyQuantityTypes?.find(kqt => kqt.id === id);
    return keyQuantityType ? keyQuantityType.name : '';
  }

  static fromWbsVM(wbs: WbsVM): EditingWbsRow {
    let editingWbsRow: EditingWbsRow;
    if (wbs) {
      editingWbsRow = new EditingWbsRow();
      editingWbsRow.wbs = wbs;
      editingWbsRow.codeLogic.setInitialValue(wbs.code);
      editingWbsRow.nameLogic.setInitialValue(wbs.name);
      editingWbsRow.unitLogic.setInitialValue(wbs.unit);
      editingWbsRow.keyQuantityTypeLogic.setInitialValue(wbs.keyQuantityType);
      // if(wbs.keyQuantityType) {
      //   let kqt = editingWbsRow.keyQuantityTypeName(wbs.keyQuantityType);
      //   editingWbsRow.keyQuantityTypeLogic.setInitialValue(kqt);
      // }

    return editingWbsRow;
  }
  }
  
  toWbsVM(): WbsVM {
    let wbs = this.wbs;
    wbs.code = this.code;
    wbs.name = this.name;
    wbs.unit = this.unit ?? "";
    wbs.keyQuantityType = this.keyQuantityType ?? "";
    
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
  
  // this is not used (and if it was it would need localization)
  // get label(): string {
  //   return 'Hierarchy Level ' + this.levelNumber;
  // }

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
