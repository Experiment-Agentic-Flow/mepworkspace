import { KeyQuantityTypeDto, KeyQuantityType as KeyQuantityTypeVM } from "libs/ecui/shared/keyquantitytypes/data-access/src/lib/models/viewmodel/keyquantitytype";
import { TextInputLogic } from "libs/ecui/ui-common/src/lib/components/textinput/logic/text-input-logic";
import { TextInputComponent } from "libs/ecui/ui-common/src/lib/components/textinput/textinput.component";

export class EditingKeyQuantityTypeRow {
  keyQuantityType: KeyQuantityTypeVM;
  nameLogic: TextInputLogic = new TextInputLogic();
  nameInput: TextInputComponent;
  isCreateSave = false;
  lastFocusElement: HTMLElement;
  divKeyQuantityTypeRow: HTMLElement;
  isRowSelected = false;
  isMoreClicked = false;
  pendingDelete = false;
  pendingRestore = false;

  get name(): string {
    if (this.nameLogic.hasValue) {
      return this.nameLogic.value.trim().replace(/ +/g, " ");
    }
    return '';
  }

  get keyQuantityTypeHasError(): boolean {
    return (
      this.nameLogic.hasError
    );
  }

  get isNewKeyQuantityType(): boolean {
    return this.keyQuantityType == null || this.keyQuantityType.id == null;
  }

  static fromKeyQuantityTypeVM(keyQuantityType: KeyQuantityTypeVM): EditingKeyQuantityTypeRow {
    const editingKeyQuantityTypeRow: EditingKeyQuantityTypeRow = new EditingKeyQuantityTypeRow();
    editingKeyQuantityTypeRow.keyQuantityType = keyQuantityType;
    editingKeyQuantityTypeRow.applyVMChanges(true);

    return editingKeyQuantityTypeRow;
  }

  toKeyQuantityTypeVM(): KeyQuantityTypeVM {
    const keyQuantityType = new KeyQuantityTypeVM();
    keyQuantityType.id = this.keyQuantityType.id;
    keyQuantityType.name = this.name;

    return keyQuantityType;
  }

  applyVMChanges(forced: boolean = false) {
    if (this.keyQuantityType) {
      if (forced) {
        this.nameLogic.errorCode = '';
        this.nameLogic.setInitialValue(this.keyQuantityType.name);
      } else {
        if (this.name === this.keyQuantityType.name) {
          this.nameLogic.setInitialValue(this.keyQuantityType.name);
        }
      }
    }
  }
}
