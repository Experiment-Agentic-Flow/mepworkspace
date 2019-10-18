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

  isLocked?: boolean;
  pendingDelete?: boolean = false;

  get isNewUnit(): boolean {
    return this.id == null;
  }

  loadFromDto(dto: UnitDto) {
    this.id = dto.id;
    this.unit = dto.unit;
    this.name = dto.name;
    this.aliases = dto.aliases;
    this.unitSystemId = dto.unitSystemId;
    this.unitTypeId = dto.unitTypeId;
  }

  toDto(): UnitDto {
    const dto = new UnitDto(this.id, name);
    dto.id = this.id;
    dto.unit = this.unit;
    dto.name = this.name;
    dto.aliases = this.aliases;
    dto.unitTypeId = this.unitTypeId;
    dto.unitSystemId = this.unitSystemId;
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
  unitInput: TextInputComponent;
  isExpanded: boolean;
  isRowSelected: boolean;
  isDuplicated: boolean;
  dirty: boolean = false;
  isCreateSave: boolean = false;
  onExpandOrCollapse: (isAutomatic: boolean, focusLevel?: EditingUnitRow) => void;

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

  get isNewUnit(): boolean {
    return this.unit == null || this.unit.id == null;
  }

  get unitHasError(): boolean {
    return this.unitLogic.hasError || this.nameLogic.hasError || this.aliasesLogic.hasError;
  }

  static fromunitVM(unit: UnitVM): EditingUnitRow {
    let editingunitRow: EditingUnitRow;

    if (unit) {
      editingunitRow = new EditingUnitRow();
      editingunitRow.unit = unit;
      editingunitRow.unitLogic.setInitialValue(unit.unit);
      editingunitRow.nameLogic.setInitialValue(unit.name);
    }

    return editingunitRow;
  }

  toUnitVM(): UnitVM {
    let unit = new UnitVM();
    unit = this.unit;
    unit.unit = this.unitText;
    unit.name = this.name;

    return unit;
  }
}
