// This is runtime unit for only the parts of a unit we need at runtime.
// so we can do things like conversion and auto-formulas and formula validation.
// It does not have a code, the code is in a higher lever record so we don't have to deal 

import { UnitDto } from "./dto/unit-dto";
import { UnitTypeDto } from "./dto/unittype";

// with aliases at this level.
export class UnitBase {
    public name: string;
    public unitTypeDisplayName: string;
    public unitTypeDefinition: string;
    public dimensionLength: number;
    public dimensionWeight: number;
    public dimensionTime: number;
    public dimensionMoney: number;
    public convertMultiply: number;
    public convertDivide: number;
  
    constructor(
        //code: string,
        name: string,
        unitTypeDisplayName: string,
        unitTypeDefinition: string,
        convertMultiply: number,
        convertDivide: number,
        dimensionLength?: number,
        dimensionWeight?: number,
        dimensionTime?: number,
        dimensionMoney?: number) {

        //this.code = code;
        this.name = name;
        this.unitTypeDisplayName = unitTypeDisplayName;
        this.unitTypeDefinition = unitTypeDefinition;
        this.convertMultiply = convertMultiply;
        this.convertDivide = convertDivide;
        this.dimensionLength = dimensionLength ?? 0;
        this.dimensionWeight = dimensionWeight ?? 0;
        this.dimensionTime = dimensionTime ?? 0;
        this.dimensionMoney = dimensionMoney ?? 0;
        }

    private static unitTypeDefinitionPart(dimension: number, key: string): string {
      let part = "";
      if (dimension) {
        part += key;
        if (dimension > 1)
          part += "^" + dimension;      
      }

      return part;
    }

    static createUnitBase(unitDto: UnitDto, unitTypeDtos: UnitTypeDto[]): UnitBase {
      let unitType: UnitTypeDto;
      let unitTypeDefinition = UnitBase.unitTypeDefinitionPart(unitDto.dimensionLength, "Length") 
            + UnitBase.unitTypeDefinitionPart(unitDto.dimensionTime, "Time") 
            + UnitBase.unitTypeDefinitionPart(unitDto.dimensionWeight, "Weight") 
            + UnitBase.unitTypeDefinitionPart(unitDto.dimensionMoney, "Money");
      let unitTypeDisplayName = unitTypeDefinition;

      if (unitTypeDtos) {
          if (unitDto.unitTypeId)
              unitType = unitTypeDtos.find(ut => ut.id === unitDto.unitTypeId);
          
          if ( ! unitType)
              unitType = unitTypeDtos.find(ut => ut.dimensionLength === unitDto.dimensionLength && ut.dimensionTime === unitDto.dimensionTime && ut.dimensionWeight === unitDto.dimensionWeight && ut.dimensionMoney === unitDto.dimensionMoney);

          if (unitType) {
              unitTypeDisplayName = unitType.localizedTypeName;
          }
      }

      const unitBase = new UnitBase(unitDto.name, unitTypeDisplayName, unitTypeDefinition, unitDto.convertMultiply, unitDto.convertDivide, unitDto.dimensionLength, unitDto.dimensionWeight, unitDto.dimensionTime, unitDto.dimensionMoney);
      
      return unitBase;
    }
}

export class UnitWithCode {
    static constraints = {
      code: {
        minLength: UnitDto.constraints.code.minLength,
        maxLength: UnitDto.constraints.code.maxLength,
      },
      name: {
        minLength: UnitDto.constraints.name.minLength,
        maxLength: UnitDto.constraints.name.maxLength,
      },
    }

    constructor(public code: string, public unitBase: UnitBase) {
    }

    get name(): string {
        return this.unitBase ? this.unitBase.name : "";
    }

    get unitTypeDisplayName(): string {
        return this.unitBase ? this.unitBase.unitTypeDisplayName : "";
    }

    get unitTypeDefinition(): string {
        return this.unitBase ? this.unitBase.unitTypeDefinition : "";
    }

    get convertMultiply(): number {
        return this.unitBase ? this.unitBase.convertMultiply : 1;
    }

    get convertDivide(): number {
        return this.unitBase ? this.unitBase.convertDivide : 1;
    }

    get dimensionLength(): number {
        return this.unitBase ? this.unitBase.dimensionLength : 0;
    }

    get dimensionTime(): number {
        return this.unitBase ? this.unitBase.dimensionTime : 0;
    }

    get dimensionWeight(): number {
        return this.unitBase ? this.unitBase.dimensionWeight : 0;
    }
    
    get dimensionMoney(): number {
        return this.unitBase ? this.unitBase.dimensionMoney : 0;
    }      

    static convertTo(valueFrom: number, unitWithCodeFrom: UnitWithCode, unitWithCodeTo: UnitWithCode): number {
        let result = valueFrom;

        if (unitWithCodeFrom && unitWithCodeTo) {
            const base = valueFrom * unitWithCodeFrom.convertMultiply / unitWithCodeFrom.convertDivide;
            const converted = base * unitWithCodeTo.convertDivide / unitWithCodeTo.convertMultiply;
            result = converted;
        }

        return result;
    }

    static areConvertible(unitWithCodeFrom: UnitWithCode, unitWithCodeTo: UnitWithCode): boolean {

        if (!unitWithCodeTo)
            return false;

        if (!unitWithCodeFrom)
            return false;

        return unitWithCodeFrom.unitTypeDefinition === unitWithCodeTo.unitTypeDefinition;
    }

    static areSame(unitWithCodeFrom: UnitWithCode, unitWithCodeTo: UnitWithCode): boolean {

      if (! UnitWithCode.areConvertible(unitWithCodeFrom, unitWithCodeTo))
          return false;
      
      const one = 1.0;
      const convertTo = UnitWithCode.convertTo(one, unitWithCodeFrom, unitWithCodeTo);
      const diff = Math.abs(convertTo - one); 
      const nearlySame = (diff < 0.00000001);

      if ( ! nearlySame)
        return false; 

      return true;     
    }

    static createBasic(code: string, name: string, unitTypeDisplayName: string, unitTypeDefinition: string): UnitWithCode {
        return new UnitWithCode(code, new UnitBase(name, unitTypeDisplayName, unitTypeDefinition, 1, 1));        
    }
}