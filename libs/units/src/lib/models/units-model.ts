import { UnitOfMeasureToFrom } from "libs/units/src/lib/models/viewmodel/unit";
import { Unit as UnitVM } from "libs/units/src/lib/models/viewmodel/unit";
import { TextInputLogic, TextInputLogicMode, TextInputComponent } from "@hcworkspace/twine-libraries";
import { UnitDto } from "libs/twine-persist/src/lib/units/models/dto/unit-dto";

export class EditingUnitRow {
  unit: UnitVM;
  unitLogic: TextInputLogic = new TextInputLogic();
  nameLogic: TextInputLogic = new TextInputLogic();
  aliasesLogic: TextInputLogic = new TextInputLogic();
  sourceValueLogic: TextInputLogic = new TextInputLogic(TextInputLogicMode.FloatingPoint);
  targetValueLogic: TextInputLogic = new TextInputLogic(TextInputLogicMode.FloatingPoint);
  unitTypeId: string;
  unitSystemId: string;
  defaultConversionUnitID: string;
  targetUnitID: string;
  unitInput: TextInputComponent;
  aliasesInput: TextInputComponent;
  nameInput: TextInputComponent;
  divUnitRow: HTMLElement;
  isExpanded: boolean = false;
  isRowSelected: boolean = false;
  sourceUnitLogic: TextInputLogic = new TextInputLogic();
  isCreateSave: boolean = false;
  lastFocusElement: HTMLElement;
  pendingDelete: boolean = false;
  pendingRestore: boolean = false;
  showCantDeleteModal: () => void;
  isAssociatedWithOtherUnit: boolean = false;

  get unitText(): string {
    if (this.unitLogic.hasValue) {
      return this.unitLogic.value.trim();
    }
    return '';
  }

  get name(): string {
    if (this.nameLogic.hasValue) {
      return this.nameLogic.value.trim();
    }
    return '';
  }

  get aliases(): string {
    if (this.aliasesLogic.hasValue) {
      return this.aliasesLogic.value.replace(/ /g, '');
    }
    return '';
  }

  get sourceValue(): number {
    if (this.sourceValueLogic.hasValue) {
      return this.sourceValueLogic.floatingPointValue;
    }
    return 0;
  }

  get targetValue(): number {
    if (this.targetValueLogic.hasValue) {
      return this.targetValueLogic.floatingPointValue;
    }
    return 0;
  }

  get isNewUnit(): boolean {
    return this.unit == null || this.unit.id == null;
  }

  get unitHasError(): boolean {
    return (
      this.unitLogic.hasError ||
      this.nameLogic.hasError ||
      this.aliasesLogic.hasError ||
      this.sourceValueLogic.hasError ||
      this.targetValueLogic.hasError
    );
  }

  static fromUnitVM(
    unit: UnitVM,
    allUnits: UnitDto[]
  ): EditingUnitRow {
    let editingUnitRow: EditingUnitRow;
    editingUnitRow = new EditingUnitRow();
    editingUnitRow.unit = unit;
    editingUnitRow.applyVMChanges(allUnits, true);

    return editingUnitRow;
  }

  toUnitVM(): UnitVM {
    let unit = new UnitVM();
    unit.id = this.unit.id;
    unit.unit = this.unitText;
    unit.name = this.name;
    unit.definition = this.unit.definition;
    unit.abbreviations = this.aliases;
    unit.defaultConversionUnitID = this.defaultConversionUnitID;
    unit.unitTypeId = this.unitTypeId;
    unit.unitSystemId = this.unitSystemId;

    return unit;
  }

  applyVMChanges(units: UnitDto[], forced: boolean = false) {
    if (this.unit) {
      if (forced) {
        this.unitLogic.errorCode = '';
        this.nameLogic.errorCode = '';
        this.aliasesLogic.errorCode = '';
        this.sourceValueLogic.errorCode = '';
        this.targetValueLogic.errorCode = '';
        this.unitLogic.setInitialValue(this.unit.unit);
        this.sourceUnitLogic.setInitialValue(this.unit.unit);
        this.nameLogic.setInitialValue(this.unit.name);
        this.aliasesLogic.setInitialValue(
          EditingUnitRow.joinAlias(EditingUnitRow.splitAlias(this.unit.abbreviations), ', ')
        );
        this.unitTypeId = this.unit.unitTypeId;
        this.unitSystemId = this.unit.unitSystemId;
        this.defaultConversionUnitID = this.unit.defaultConversionUnitID;

        let utf = new UnitOfMeasureToFrom();
        utf.fromDefinition(this.unit.definition, undefined);

        this.sourceValueLogic.setInitialValue(utf.fromFactor);
        this.targetValueLogic.setInitialValue(utf.toFactor);

        let found = units.find(u => u.unit == utf.toCode);

        if (found) {
          this.targetUnitID = found.id;
        }

        this.isRowSelected = false;
      }
      else {
        if (this.unitText === this.unit.unit) {
          this.unitLogic.setInitialValue(this.unit.unit);
          this.sourceUnitLogic.setInitialValue(this.unit.unit);
        }

        if (this.name === this.unit.name) {
          this.nameLogic.setInitialValue(this.unit.name);
        }

        if (this.unit.abbreviations && this.aliases === this.unit.abbreviations) {
          this.aliasesLogic.setInitialValue(
            EditingUnitRow.joinAlias(EditingUnitRow.splitAlias(this.unit.abbreviations), ', ')
          );
        }

        let utf = new UnitOfMeasureToFrom();
        utf.fromDefinition(this.unit.definition, undefined);

        if (this.sourceValueLogic.floatingPointValue === utf.fromFactor) {
          this.sourceValueLogic.setInitialValue(utf.fromFactor);
        }

        if (this.targetValueLogic.floatingPointValue === utf.toFactor) {
          this.targetValueLogic.setInitialValue(utf.toFactor);
        }

        if (this.unitTypeId === this.unit.unitTypeId) {
          this.unitTypeId = this.unit.unitTypeId;
        }

        if (this.unitSystemId === this.unit.unitSystemId) {
          this.unitSystemId = this.unit.unitSystemId;
        }

        if (this.defaultConversionUnitID === this.unit.defaultConversionUnitID) {
          this.defaultConversionUnitID = this.unit.defaultConversionUnitID;
        }


        let found = units.find(u => u.unit == utf.toCode);

        if (found && this.targetUnitID === found.id) {
          this.targetUnitID = found.id;
        }
      }
    }
  }

  static splitString: string = ',';

  static splitAlias(aliases: string, splitString = EditingUnitRow.splitString): string[] {
    if (aliases) {
      return aliases.replace(/ /g, '').split(splitString);
    }

    return [];
  }

  static joinAlias(aliases: string[], splitString = EditingUnitRow.splitString): string {
    if (aliases && aliases.length > 0) {
      return aliases.join(splitString);
    }

    return '';
  }

  setFocusOnErrorElement() {
    setTimeout(() => {
      if (this.unitLogic.hasError && this.unitInput) {
        this.unitInput.input.nativeElement.focus();
      }
      else if (this.aliasesLogic.hasError && this.aliasesInput) {
        this.aliasesInput.input.nativeElement.focus();
      }
      else if (this.nameLogic.hasError && this.nameInput) {
        this.nameInput.input.nativeElement.focus();
      }
    });
  }
}
