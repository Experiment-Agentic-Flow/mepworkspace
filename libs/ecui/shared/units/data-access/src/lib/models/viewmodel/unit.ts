import { UnitDto } from "../dto/unit-dto";
import { UnitSystem } from "./unitsystem";
import { UnitType } from "./unittype";

export class Unit {
  id: string;
  //unit: string;
  aliasCodes: string;
  name: string;
  definition: string;
  unitType: UnitType = new UnitType();
  unitSystem: UnitSystem = new UnitSystem();
  isDeleted: boolean;
  isDefault: boolean; //not sure what this is for
  isBaseUnit: boolean;
  //defaultConversionUnitID: string;
  isLocked: boolean;


  // reworked fields
  code: string;

  // these are localized
  get unitTypeName(): string { return this.unitType.localizedTypeName; };
  get unitSystemName(): string { return this.unitSystem.localizedSystemName; };

  defaultConversionUnitCode: string;
  unitSystemIndex: number;
  //aliasCodes: string;
  convertMultiply: number;
  convertDivide: number;
  dimensionLength: number;
  dimensionTime: number;
  dimensionWeight: number;
  dimensionMoney: number;

  static fromDto(dto: UnitDto, unitTypes:UnitType[], unitSystems: UnitSystem[]): Unit {
    const vm = new Unit();
    vm.loadFromDto(dto, unitTypes, unitSystems);
    return vm;
  }

  loadFromDto(dto: UnitDto, unitTypes: UnitType[], unitSystems: UnitSystem[]) {
    this.id = dto.id;
    this.code = dto.code;

    // transitional code
    //if ( ! this.code && dto.unit)
    //  this.code = dto.unit;


    this.name = dto.name;
    this.definition = dto.definition;
    //this.abbreviations = dto.abbreviations;
    this.unitSystem = unitSystems.find(us => us.id == dto.unitSystemId) ?? unitSystems[0];
    this.unitType = unitTypes.find(us => us.id == dto.unitTypeId) ?? unitTypes[0];
    this.isDeleted = dto.isDeleted;
    this.isDefault = dto.isDefault;
    this.isBaseUnit = dto.isBaseUnit;
    //this.defaultConversionUnitID = dto.defaultConversionUnitID;

    this.defaultConversionUnitCode = dto.defaultConversionUnitCode;
    this.unitSystemIndex = dto.unitSystemIndex;
    
    this.aliasCodes = dto.aliasCodes;
    //if ( ! this.aliasCodes && dto.abbreviations)
    //  this.aliasCodes = dto.abbreviations;

    Unit.copyConvertAndDimension(this, dto);
  }

  static copyConvertAndDimension(
    unitDst: {convertMultiply: number, convertDivide: number , dimensionLength: number; dimensionTime: number; dimensionWeight: number; dimensionMoney: number },
    unitSrc: {convertMultiply: number, convertDivide: number , dimensionLength: number; dimensionTime: number; dimensionWeight: number; dimensionMoney: number }) 
    {
    unitDst.convertMultiply = unitSrc.convertMultiply ?? 1;
    unitDst.convertDivide = unitSrc.convertDivide ?? 1;
    unitDst.dimensionLength = unitSrc.dimensionLength ?? 0;
    unitDst.dimensionTime = unitSrc.dimensionTime ?? 0;
    unitDst.dimensionWeight = unitSrc.dimensionWeight ?? 0;
    unitDst.dimensionMoney = unitSrc.dimensionMoney ?? 0;
  }

  static parseAliasCodes(aliasCodes: string): string[] {
    if ( ! aliasCodes)
      return [];
    
    let parts = aliasCodes.split(",");
    const result: string[] = [];

    parts.forEach(part => {
      part = part.trim();
      if (part && result.indexOf(part) < 0)
        result.push(part);
    });

    return result;
  }

  static stringifyAliasCodes(aliasCodes: string[]): string {
    const result = aliasCodes.join(", "); // nicer if there is a space after the commo, but not required

    return result;
  }


  toDto(): UnitDto {
    const dto = new UnitDto();
    dto.id = this.id;
    dto.code = this.code;
    //dto.unit = this.code;
    dto.name = this.name;
    //dto.abbreviations = this.aliasCodes;
    dto.definition = this.definition;
    dto.unitTypeId = this.unitType.id;
    dto.unitSystemId = this.unitSystem.id;
    dto.isDefault = this.isDefault; // still no idea what this is for...
    dto.isBaseUnit = this.isBaseUnit;
    //dto.defaultConversionUnitID = undefined;//this.defaultConversionUnitID;

    dto.defaultConversionUnitCode = this.defaultConversionUnitCode;
    dto.unitSystemIndex = this.unitSystemIndex;
    dto.aliasCodes = this.aliasCodes;
    Unit.copyConvertAndDimension(dto, this);    
    return dto;
  }

  static unitTypesMatch(unit1: Unit, unit2: Unit) {
    if (unit1.unitType.id && unit1.unitType.id === unit2.unitType.id)
      return true;

    return Unit.unitDimensionsMatch(unit1, unit2);
  }

  static unitDimensionsMatch(item1: {dimensionLength: number; dimensionTime: number; dimensionWeight: number; dimensionMoney: number }, item2: {dimensionLength: number; dimensionTime: number; dimensionWeight: number; dimensionMoney: number }) {
      return item1.dimensionLength == item2.dimensionLength && item1.dimensionTime == item2.dimensionTime && item1.dimensionWeight == item2.dimensionWeight && item1.dimensionMoney == item2.dimensionMoney;
  }
}

export class UnitOfMeasureToFrom {
  toCode: string;
  toFactor: number;
  fromFactor: number;
  toPower: number;

  isNumeric(text: string): boolean {
    if (!text || text.length === 0) return false;

    const firstChar = text[0];
    return firstChar >= '0' && firstChar <= '9';
  }

  /* we wil generate a definition in a very simple consistent way
    which will be something like "3*ft/1"

  */

  toDefinition(): string {
    const multChar = '*';
    const divChar = '/';

    const toFactor = this.toFactor || 1;
    const fromFactor = this.fromFactor || 1;
    const toCode = this.toCode || '';

    let definition = '';
    definition += toFactor;
    
    if (toCode) {
      definition += multChar + toCode;
      if (this.toPower)
        definition += "^" + this.toPower;

      definition += divChar + fromFactor;
    }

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
    this.toPower = 0;

    const multChar = '*';
    const divChar = '/';
    const powChar = '^';
    //let definition = this.definition;

    // this is some primitive parsing tha handles basic definition format
    if (definition) {
      const partMult = definition.split(multChar);
      if (partMult.length > 1) {
        if (this.isNumeric(partMult[0])) {
          this.toFactor = parseFloat(partMult[0]);
          const partDiv = partMult[1].split(divChar);
          this.toCode = partDiv[0];
          if (partDiv.length > 1) this.fromFactor = parseFloat(partDiv[1]);
        } else if (this.isNumeric(partMult[1])) {
          this.toFactor = parseFloat(partMult[1]);
          const partDiv = partMult[0].split(divChar);
          this.toCode = partDiv[0];
          if (partDiv.length > 1) this.fromFactor = parseFloat(partDiv[1]);
        }
      } else {
        const partDiv = definition.split(divChar);
        if (this.isNumeric(partDiv[0])) {
          this.fromFactor = parseFloat(partDiv[0]);
          if (partDiv.length > 1) this.toCode = partDiv[1];
        } else {
          this.toCode = partDiv[0];
          if (partDiv.length > 1) this.fromFactor = parseFloat(partDiv[1]);
        }
      }
    }

    const partsPower = this.toCode.split(powChar);
    if (partsPower.length > 1) {
      this.toPower = parseInt(partsPower[1]);
      this.toCode = partsPower[0];
    }

    if (!uomsCheck) return true;

    if (this.toCode === '') return true;

    for (let ix = 0; ix < uomsCheck.length; ++ix) {
      const uom = uomsCheck[ix];

      if (uom.code === this.toCode) return true;

      if (uom.aliasCodes === this.toCode) return true;
    }

    return false;
  }
}
