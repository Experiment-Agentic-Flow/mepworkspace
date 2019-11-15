import { UnitDto } from '../dto/unit-dto';
import { TextInputLogic, TextInputLogicMode } from 'libs/twine-libraries/src/lib/common/textinput/TextInputLogic';
import { TextInputComponent } from 'libs/twine-libraries/src/lib/common/textinput/TextInputComponent';
import { Pipe, PipeTransform } from '@angular/core';
import { BsComboBoxComponent } from 'libs/twine-libraries/src/lib/common/BsComboBoxComponent';

export class UnitVM {
  id: string;
  unit: string;
  abbreviations: string;
  name: string;
  definition: string;
  unitTypeId: string;
  unitSystemId: string;
  isDeleted: boolean;
  isDefault: boolean;
  isBaseUnit: boolean;
  defaultConversionUnitID: string;
  isLocked: boolean;

  loadFromDto(dto: UnitDto) {
    this.id = dto.id;
    this.unit = dto.unit;
    this.name = dto.name;
    this.definition = dto.definition;
    this.abbreviations = dto.abbreviations;
    this.unitSystemId = dto.unitSystemId;
    this.unitTypeId = dto.unitTypeId;
    this.isDeleted = dto.isDeleted;
    this.isDefault = dto.isDefault;
    this.isBaseUnit = dto.isBaseUnit;
    this.defaultConversionUnitID = dto.defaultConversionUnitID;
  }

  toDto(): UnitDto {
    const dto = new UnitDto();
    dto.id = this.id;
    dto.unit = this.unit;
    dto.name = this.name;
    dto.abbreviations = this.abbreviations;
    dto.definition = this.definition;
    dto.unitTypeId = this.unitTypeId;
    dto.unitSystemId = this.unitSystemId;
    dto.isDefault = this.isDefault;
    dto.isBaseUnit = this.isBaseUnit;
    dto.defaultConversionUnitID = this.defaultConversionUnitID;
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
  sourceValueLogic: TextInputLogic = new TextInputLogic(TextInputLogicMode.FloatingPoint);
  targetValueLogic: TextInputLogic = new TextInputLogic(TextInputLogicMode.FloatingPoint);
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
    allUnits: { id: string; unit: string }[]
  ): EditingUnitRow {
    let editingUnitRow: EditingUnitRow;
    editingUnitRow = new EditingUnitRow();
    editingUnitRow.unit = unit;
    editingUnitRow.applyVMChanges(allUnits);

    return editingUnitRow;
  }

  toUnitVM(): UnitVM {
    let unit = new UnitVM();
    unit = this.unit;
    unit.unit = this.unitText;
    unit.name = this.name;
    unit.abbreviations = this.aliases;
    unit.defaultConversionUnitID = this.defaultConversionUnitID;
    unit.unitTypeId = this.unitTypeId;
    unit.unitSystemId = this.unitSystemId;

    return unit;
  }

  applyVMChanges(units: { id: string; unit: string }[]) {
    if (this.unit) {
      this.unitLogic.setInitialValue(this.unit.unit);
      this.sourceUnitLogic.setInitialValue(this.unit.unit);
      this.nameLogic.setInitialValue(this.unit.name);

      if (this.unit.abbreviations) {
        this.aliasesLogic.setInitialValue(
          EditingUnitRow.joinAlias(EditingUnitRow.splitAlias(this.unit.abbreviations), ', ')
        );
      }

      let utf = new UnitOfMeasureToFrom();
      utf.fromDefinition(this.unit.definition, undefined);

      this.sourceValueLogic.setInitialValue(utf.fromFactor);
      this.targetValueLogic.setInitialValue(utf.toFactor);
      this.unitTypeId = this.unit.unitTypeId;
      this.unitSystemId = this.unit.unitSystemId;
      this.defaultConversionUnitID = this.unit.defaultConversionUnitID;
      let found = units.find(u => u.unit == utf.toCode);
      if (found) this.targetUnitID = found.id;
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
    return (
      this.unitText !== this.unit.unit ||
      this.name !== this.unit.name ||
      this.unitTypeId !== this.unit.unitTypeId ||
      this.unitSystemId !== this.unit.unitSystemId ||
      this.defaultConversionUnitID !== this.unit.defaultConversionUnitID
    );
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

export class UnitOfMeasureToFrom {
  toCode: string;
  toFactor: number;
  fromFactor: number;

  isNumeric(text: string): boolean {
    if (!text || text.length == 0) return false;

    let firstChar = text[0];
    return firstChar >= '0' && firstChar <= '9';
  }

  /* we wil generate a definition in a very simple consistent way
    which will be something like "3*ft/1"

  */

  toDefinition(): string {
    let multChar = '*';
    let divChar = '/';

    let toFactor = this.toFactor || 1;
    let fromFactor = this.fromFactor || 1;
    let toCode = this.toCode || '';

    let definition = '';
    definition += toFactor;
    definition += multChar + toCode;
    definition += divChar + fromFactor;

    return definition;
  }

  /* technically a unit definition should be completely free-form, but for
     now we will assume a normalized 3 part definition for simple types so we don't
     have to write a full parser (yet), so

  1 yd = 3 ft

  "3*ft/1"
  or
  "ft*3/1"


  12 in = 1 ft

  "1*ft/12"
  or
  "ft*1/12"

  */

  fromDefinition(definition: string, uomsCheck: UnitVM[]): boolean {
    this.toCode = '';
    this.toFactor = 1;
    this.fromFactor = 1;

    let multChar = '*';
    let divChar = '/';
    //let definition = this.definition;

    // this is some primitive parsing tha handles basic definition format
    let partMult = definition.split(multChar);
    if (partMult.length > 1) {
      if (this.isNumeric(partMult[0])) {
        this.toFactor = parseFloat(partMult[0]);
        let partDiv = partMult[1].split(divChar);
        this.toCode = partDiv[0];
        if (partDiv.length > 1) this.fromFactor = parseFloat(partDiv[1]);
      } else if (this.isNumeric(partMult[1])) {
        this.toFactor = parseFloat(partMult[1]);
        let partDiv = partMult[0].split(divChar);
        this.toCode = partDiv[0];
        if (partDiv.length > 1) this.fromFactor = parseFloat(partDiv[1]);
      }
    } else {
      let partDiv = definition.split(divChar);
      if (this.isNumeric(partDiv[0])) {
        this.fromFactor = parseFloat(partDiv[0]);
        if (partDiv.length > 1) this.toCode = partDiv[1];
      } else {
        this.toCode = partDiv[0];
        if (partDiv.length > 1) this.fromFactor = parseFloat(partDiv[1]);
      }
    }

    if (!uomsCheck) return true;

    if (this.toCode == '') return true;

    for (let ix = 0; ix < uomsCheck.length; ++ix) {
      let uom = uomsCheck[ix];

      if (uom.unit == this.toCode) return true;

      if (uom.abbreviations == this.toCode) return true;
    }

    return false;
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
