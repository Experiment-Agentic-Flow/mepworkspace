import { UnitDto } from '../../../../../twine-persist/src/lib/units/models/dto/unit-dto';

export class Unit {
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

  static fromDto(dto: UnitDto): Unit {
    const vm = new Unit();
    vm.loadFromDto(dto);
    return vm;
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

  fromDefinition(definition: string, uomsCheck: Unit[]): boolean {
    this.toCode = '';
    this.toFactor = 1;
    this.fromFactor = 1;

    let multChar = '*';
    let divChar = '/';
    //let definition = this.definition;

    // this is some primitive parsing tha handles basic definition format
    if (definition) {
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
