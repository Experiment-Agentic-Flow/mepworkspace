import { UnitOfMeasureToFrom, Unit as UnitVM } from '../models/viewmodel/unit';
import { TextInputLogic, TextInputLogicMode, TextInputComponent } from '@hcworkspace/ecui/ui-common';
//import { UnitDto } from '@hcworkspace/ecui/shared/units/data-access';
import { UnitType } from '../..';

export class EditingUnitRow {
  //static splitString = ',';
  unit: UnitVM;
  codeLogic: TextInputLogic = new TextInputLogic();
  nameLogic: TextInputLogic = new TextInputLogic();
  aliasesLogic: TextInputLogic = new TextInputLogic();
  sourceValueLogic: TextInputLogic = new TextInputLogic(TextInputLogicMode.FloatingPoint, "V16");
  targetValueLogic: TextInputLogic = new TextInputLogic(TextInputLogicMode.FloatingPoint, "V16");
  unitTypeId: string;
  unitSystemId: string;
  //defaultConversionUnitID: string;
  defaultConversionUnitCode: string;
  targetUnitID: string;
  unitInput: TextInputComponent;
  aliasesInput: TextInputComponent;
  nameInput: TextInputComponent;
  divUnitRow: HTMLElement;
  isExpanded = false;
  isRowSelected = false;
  sourceCodeLogic: TextInputLogic = new TextInputLogic();
  isCreateSave = false;
  lastFocusElement: HTMLElement;
  pendingDelete = false;
  pendingRestore = false;
  showCantDeleteModal: () => void;
  isAssociatedWithOtherUnit = false;

  /* moved this logic to class Unit.  Also got rid of removing all spaces because we may want to support units with internal space (like "SQ FT")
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
*/
  get unitCode(): string {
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

  get aliasCodes(): string {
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
      this.codeLogic.hasError ||
      this.nameLogic.hasError ||
      this.aliasesLogic.hasError ||
      this.sourceValueLogic.hasError ||
      this.targetValueLogic.hasError
    );
  }

  static fromUnitVM(unit: UnitVM, allUnits: {id: string; code: string}[]): EditingUnitRow {
    let editingUnitRow: EditingUnitRow;
    editingUnitRow = new EditingUnitRow();
    editingUnitRow.unit = unit;
    editingUnitRow.applyVMChanges(allUnits, true);

    return editingUnitRow;
  }

  toUnitVM(unitTypes: UnitType[]): UnitVM {
    const unit = new UnitVM();
    unit.id = this.unit.id;
    unit.code = this.unitCode;
    unit.name = this.name;
    unit.definition = this.unit.definition;
    unit.aliasCodes = this.aliasCodes;
    unit.defaultConversionUnitCode = this.defaultConversionUnitCode;
    unit.unitTypeId = this.unitTypeId;
    unit.unitSystemId = this.unitSystemId;
    let unitType = unitTypes.find(ut => ut.id == this.unitTypeId);

    if (unitType) {
      unit.dimensionLength = unitType.dimensionLength;
      unit.dimensionTime = unitType.dimensionTime;
      unit.dimensionWeight = unitType.dimensionWeight;
      unit.dimensionMoney = unitType.dimensionMoney;
    }

    return unit;
  }

  applyVMChanges(units: {id: string, code: string}[], forced: boolean = false) {
    if (this.unit) {
      if (forced) {
        this.codeLogic.errorCode = '';
        this.nameLogic.errorCode = '';
        this.aliasesLogic.errorCode = '';
        this.sourceValueLogic.errorCode = '';
        this.targetValueLogic.errorCode = '';
        this.codeLogic.setInitialValue(this.unit.code);
        this.sourceCodeLogic.setInitialValue(this.unit.code);
        this.nameLogic.setInitialValue(this.unit.name);
        this.aliasesLogic.setInitialValue(
          UnitVM.stringifyAliasCodes(UnitVM.parseAliasCodes(this.unit.aliasCodes))
        );
        this.unitTypeId = this.unit.unitTypeId;
        this.unitSystemId = this.unit.unitSystemId;
        //this.defaultConversionUnitID = undefined;
        this.defaultConversionUnitCode = this.unit.defaultConversionUnitCode;

        const utf = new UnitOfMeasureToFrom();
        utf.fromDefinition(this.unit.definition, undefined);
        
        // if (utf.toFactor && this.unit.convertMultiply && utf.toFactor != this.unit.convertMultiply) {
        //   this.unit.convertMultiply = utf.toFactor;
        // }
        // if (utf.fromFactor && this.unit.convertDivide && utf.fromFactor != this.unit.convertDivide) {
        //   this.unit.convertDivide = utf.fromFactor;
        // }
        
        this.sourceValueLogic.setInitialValue(utf.fromFactor);
        this.targetValueLogic.setInitialValue(utf.toFactor);

        const found = units.find(u => u.code === utf.toCode);

        if (found) {
          this.targetUnitID = found.id;
          if (utf.toPower)
            this.targetUnitID += "_^" + utf.toPower;
        }

        this.isRowSelected = false;
      } else {
        if (this.unitCode === this.unit.code) {
          this.codeLogic.setInitialValue(this.unit.code);
          this.sourceCodeLogic.setInitialValue(this.unit.code);
        }

        if (this.name === this.unit.name) {
          this.nameLogic.setInitialValue(this.unit.name);
        }

        if (this.unit.aliasCodes && this.aliasCodes === this.unit.aliasCodes) {
          this.aliasesLogic.setInitialValue(
            UnitVM.stringifyAliasCodes(UnitVM.parseAliasCodes(this.unit.aliasCodes))
          );
        }

        const utf = new UnitOfMeasureToFrom();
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

        if (this.defaultConversionUnitCode === this.unit.defaultConversionUnitCode) {
          this.defaultConversionUnitCode = this.unit.defaultConversionUnitCode;
        }

        const found = units.find(u => u.code === utf.toCode);

        if (found && this.targetUnitID === found.id) {
          this.targetUnitID = found.id;
          if (utf.toPower)
            this.targetUnitID += "_^" + utf.toPower;
        }
      }
    }
  }

  setFocusOnErrorElement() {
    setTimeout(() => {
      if (this.codeLogic.hasError && this.unitInput) {
        this.unitInput.input.nativeElement.focus();
      } else if (this.aliasesLogic.hasError && this.aliasesInput) {
        this.aliasesInput.input.nativeElement.focus();
      } else if (this.nameLogic.hasError && this.nameInput) {
        this.nameInput.input.nativeElement.focus();
      }
    });
  }
}
