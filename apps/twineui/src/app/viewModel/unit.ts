import { UnitDto } from '../dto/unit-dto';
import { TextInputLogic } from 'libs/twine-libraries/src/lib/common/textinput/TextInputLogic';
import { TextInputComponent } from 'libs/twine-libraries/src/lib/common/textinput/TextInputComponent';

export class UnitVM {
  id: string;
  unit: string;
  aliases: string;
  name: string;
  unitTypeId: string;
  unitSystemId: string;
  isDeleted: boolean;
  sourceValue?: number;
  targetValue?: number;
  defaultConversionUnitId?: string;
  targetUnitId?: string;
  isLocked?: boolean;
  pendingDelete?: boolean = false;

  loadFromDto(dto: UnitDto) {
    this.id = dto.id;
    this.unit = dto.unit;
    this.name = dto.name;
    this.aliases = dto.aliases;
    this.unitSystemId = dto.unitSystemId;
    this.unitTypeId = dto.unitTypeId;
    this.sourceValue = dto.sourceValue;
    this.targetValue = dto.targetValue;
    this.defaultConversionUnitId = dto.defaultConversionUnitId;
    this.targetUnitId = dto.targetUnitId;
  }

  toDto(): UnitDto {
    const dto = new UnitDto(this.id, name);
    dto.id = this.id;
    dto.unit = this.unit;
    dto.name = this.name;
    dto.aliases = this.aliases;
    dto.unitTypeId = this.unitTypeId;
    dto.unitSystemId = this.unitSystemId;
    dto.sourceValue = this.sourceValue;
    dto.targetValue = this.targetValue;
    dto.defaultConversionUnitId = this.defaultConversionUnitId;
    dto.targetUnitId = this.targetUnitId;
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
  unitInput: TextInputComponent;
  isExpanded: boolean = false;
  isRowSelected: boolean;
  isDuplicated: boolean;
  dirty: boolean = false;
  isCreateSave: boolean = false;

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
    return this.unitLogic.hasError || this.nameLogic.hasError || this.aliasesLogic.hasError || this.sourceValueLogic.hasError || this.targetValueLogic.hasError;
  }

  static fromUnitVM(unit: UnitVM): EditingUnitRow {
    let editingunitRow: EditingUnitRow;

    if (unit) {
      editingunitRow = new EditingUnitRow();
      editingunitRow.unit = unit;
      editingunitRow.unitLogic.setInitialValue(unit.unit);
      editingunitRow.nameLogic.setInitialValue(unit.name);
      editingunitRow.sourceValueLogic.setInitialValue(unit.sourceValue);
      editingunitRow.targetValueLogic.setInitialValue(unit.targetValue);
    }

    return editingunitRow;
  }

  toUnitVM(): UnitVM {
    let unit = new UnitVM();
    unit = this.unit;
    unit.unit = this.unitText;
    unit.name = this.name;
    unit.sourceValue = +this.sourceValue;
    unit.targetValue = +this.targetValue;

    return unit;
  }
}
