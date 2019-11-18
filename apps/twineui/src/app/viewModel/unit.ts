import { UnitDto } from '../dto/unit-dto';
import { TextInputLogic } from 'libs/twine-libraries/src/lib/common/textinput/TextInputLogic';
import { TextInputComponent } from 'libs/twine-libraries/src/lib/common/textinput/TextInputComponent';
import { Pipe, PipeTransform } from '@angular/core';
import { BsComboBoxComponent } from 'libs/twine-libraries/src/lib/common/BsComboBoxComponent';

export class UnitVM {
  id: string;
  unit: string;
  abbreviations: string;
  name: string;
  unitTypeId: string;
  unitSystemId: string;
  isDeleted: boolean;
  isDefault: boolean;
  isBaseUnit: boolean;
  sourceValue: number;
  targetValue: number;
  defaultConversionUnitID: string;
  targetUnitID: string;
  isLocked: boolean;

  loadFromDto(dto: UnitDto) {
    this.id = dto.id;
    this.unit = dto.unit;
    this.name = dto.name;
    this.abbreviations = dto.abbreviations;
    this.unitSystemId = dto.unitSystemId;
    this.unitTypeId = dto.unitTypeId;
    this.isDeleted = dto.isDeleted;
    this.isDefault = dto.isDefault;
    this.isBaseUnit = dto.isBaseUnit;
    this.sourceValue = dto.sourceValue;
    this.targetValue = dto.targetValue;
    this.defaultConversionUnitID = dto.defaultConversionUnitID;
    this.targetUnitID = dto.targetUnitID;
  }

  toDto(): UnitDto {
    const dto = new UnitDto();
    dto.id = this.id;
    dto.unit = this.unit;
    dto.name = this.name;
    dto.abbreviations = this.abbreviations;
    dto.unitTypeId = this.unitTypeId;
    dto.unitSystemId = this.unitSystemId;
    dto.isDefault = this.isDefault;
    dto.isBaseUnit = this.isBaseUnit;
    dto.sourceValue = this.sourceValue;
    dto.targetValue = this.targetValue;
    dto.defaultConversionUnitID = this.defaultConversionUnitID;
    dto.targetUnitID = this.targetUnitID;
    return dto;
  }

  static fromDto(dto: UnitDto): UnitVM {
    const vm = new UnitVM();
    vm.loadFromDto(dto);
    return vm;
  }
}

export class EditingUnitRow {
  unit: UnitVM;
  unitLogic: TextInputLogic = new TextInputLogic();
  nameLogic: TextInputLogic = new TextInputLogic();
  aliasesLogic: TextInputLogic = new TextInputLogic();
  sourceValueLogic: TextInputLogic = new TextInputLogic();
  targetValueLogic: TextInputLogic = new TextInputLogic();
  unitTypeId: string;
  unitSystemId: string;
  defaultConversionUnitID: string;
  targetUnitID: string;
  unitInput: TextInputComponent;
  divUnitRow: HTMLElement;
  isExpanded: boolean = false;
  isRowSelected: boolean;
  sourceUnitLogic: TextInputLogic = new TextInputLogic();
  isCreateSave: boolean = false;
  lastFocusElement: HTMLElement;
  pendingDelete: boolean = false;
  pendingRestore: boolean = false;
  saveChanges: () => void;
  validateUnitBlur: () => boolean;
  validateAliasesBlur: () => boolean;
  showCantDeleteModal: () => void;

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

  get sourceValue(): string {
    if (this.sourceValueLogic.hasValue) {
      return this.sourceValueLogic.value.trim();
    }
    return '';
  }

  get targetValue(): string {
    if (this.targetValueLogic.hasValue) {
      return this.targetValueLogic.value.trim();
    }
    return '';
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

  static fromUnitVM(unit: UnitVM): EditingUnitRow {
    let editingUnitRow: EditingUnitRow;
    editingUnitRow = new EditingUnitRow();
    editingUnitRow.unit = unit;
    editingUnitRow.applyVMChanges();

    return editingUnitRow;
  }

  toUnitVM(): UnitVM {
    let unit = new UnitVM();
    unit = this.unit;
    unit.unit = this.unitText;
    unit.name = this.name;
    unit.abbreviations = this.aliases;
    unit.sourceValue = +this.sourceValue;
    unit.targetValue = +this.targetValue;
    unit.defaultConversionUnitID = this.defaultConversionUnitID;
    unit.unitSystemId = this.unitSystemId;
    unit.unitTypeId = this.unitTypeId;
    unit.targetUnitID = this.targetUnitID;

    return unit;
  }

  applyVMChanges() {
    if (this.unit) {
      this.unitLogic.setInitialValue(this.unit.unit);
      this.sourceUnitLogic.setInitialValue(this.unit.unit);
      this.nameLogic.setInitialValue(this.unit.name);

      if (this.unit.abbreviations) {
        this.aliasesLogic.setInitialValue(EditingUnitRow.joinAlias(EditingUnitRow.splitAlias(this.unit.abbreviations), ', '));
      }

      this.sourceValueLogic.setInitialValue(this.unit.sourceValue);
      this.targetValueLogic.setInitialValue(this.unit.targetValue);
      this.unitTypeId = this.unit.unitTypeId;
      this.unitSystemId = this.unit.unitSystemId;
      this.defaultConversionUnitID = this.unit.defaultConversionUnitID;
      this.targetUnitID = this.unit.targetUnitID;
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

  get unitHasChanges() {
    return (this.unitText !== this.unit.unit ||
      this.aliases !== this.unit.abbreviations ||
      this.name !== this.unit.name ||
      this.unitTypeId !== this.unit.unitTypeId ||
      this.unitSystemId !== this.unit.unitSystemId ||
      this.defaultConversionUnitID !== this.unit.defaultConversionUnitID ||
      this.targetValueLogic.floatingPointValue !== this.unit.targetValue ||
      this.sourceValueLogic.floatingPointValue !== this.unit.sourceValue ||
      this.targetUnitID !== this.unit.targetUnitID)
  }

  checkSave() {
    if (this.validateUnitBlur) {
      this.unitLogic.dirty = true;
      this.validateUnitBlur();
    }

    if (this.validateAliasesBlur) {
      this.aliasesLogic.dirty = true;
      this.validateAliasesBlur();
    }

    if (!this.unitHasError && this.unitHasChanges) {
      this.saveChanges();
    }
  }
}

@Pipe({
  name: 'nonDeleted'
})
export class NonDeletedPipe implements PipeTransform {
  transform(items: any[]): any[] {
    if (!items) return [];
    return items.filter(item => item.unit.isDeleted !== true);
  }
}