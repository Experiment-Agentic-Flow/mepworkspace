// This is runtime unit for only the parts of a unit we need at runtime.
// so we can do things like conversion and auto-formulas and formula validation.
// It does not have a code, the code is in a higher lever record so we don't have to deal
// with aliases at this level.
import { UnitDto } from './dto/unit-dto';
import { UnitBase } from './unit-base';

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
  };

  constructor(
    public code: string,
    public unitBase: UnitBase
  ) {}

  get name(): string {
    return this.unitBase ? this.unitBase.name : '';
  }

  get unitTypeDisplayName(): string {
    return this.unitBase ? this.unitBase.unitTypeDisplayName : '';
  }

  get unitTypeDefinition(): string {
    return this.unitBase ? this.unitBase.unitTypeDefinition : '';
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
      const base = (valueFrom * unitWithCodeFrom.convertMultiply) / unitWithCodeFrom.convertDivide;
      const converted = (base * unitWithCodeTo.convertDivide) / unitWithCodeTo.convertMultiply;
      result = converted;
    }

    return result;
  }

  static areConvertible(unitWithCodeFrom: UnitWithCode, unitWithCodeTo: UnitWithCode): boolean {
    if (!unitWithCodeTo) {
      return false;
    }

    if (!unitWithCodeFrom) {
      return false;
    }

    return unitWithCodeFrom.unitTypeDefinition === unitWithCodeTo.unitTypeDefinition;
  }

  static areSame(unitWithCodeFrom: UnitWithCode, unitWithCodeTo: UnitWithCode): boolean {
    if (!UnitWithCode.areConvertible(unitWithCodeFrom, unitWithCodeTo)) {
      return false;
    }

    const one = 1.0;
    const convertTo = UnitWithCode.convertTo(one, unitWithCodeFrom, unitWithCodeTo);
    const diff = Math.abs(convertTo - one);
    const nearlySame = diff < 0.00000001;

    if (!nearlySame) {
      return false;
    }

    return true;
  }

  static createBasic(
    code: string,
    name: string,
    unitTypeDisplayName: string,
    unitTypeDefinition: string
  ): UnitWithCode {
    return new UnitWithCode(code, new UnitBase(name, unitTypeDisplayName, unitTypeDefinition, 1, 1));
  }
}
