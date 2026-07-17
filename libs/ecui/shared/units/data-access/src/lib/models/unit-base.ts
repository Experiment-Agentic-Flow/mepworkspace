import { UnitDto } from './dto/unit-dto';
import { UnitTypeDto } from './dto/unittype';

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
    dimensionMoney?: number
  ) {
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
    let part = '';
    if (dimension) {
      part += key;
      if (dimension > 1) {
        part += '^' + dimension;
      }
    }

    return part;
  }

  static createUnitBase(unitDto: UnitDto, unitTypeDtos: UnitTypeDto[]): UnitBase {
    let unitType: UnitTypeDto;
    let unitTypeDefinition =
      UnitBase.unitTypeDefinitionPart(unitDto.dimensionLength, 'Length') +
      UnitBase.unitTypeDefinitionPart(unitDto.dimensionTime, 'Time') +
      UnitBase.unitTypeDefinitionPart(unitDto.dimensionWeight, 'Weight') +
      UnitBase.unitTypeDefinitionPart(unitDto.dimensionMoney, 'Money');
    let unitTypeDisplayName = unitTypeDefinition;

    if (unitTypeDtos) {
      if (unitDto.unitTypeId) {
        unitType = unitTypeDtos.find((ut) => ut.id === unitDto.unitTypeId);
      }

      if (!unitType) {
        unitType = unitTypeDtos.find(
          (ut) =>
            ut.dimensionLength === unitDto.dimensionLength &&
            ut.dimensionTime === unitDto.dimensionTime &&
            ut.dimensionWeight === unitDto.dimensionWeight &&
            ut.dimensionMoney === unitDto.dimensionMoney
        );
      }

      if (unitType) {
        unitTypeDisplayName = unitType.localizedTypeName;
      }
    }

    const unitBase = new UnitBase(
      unitDto.name,
      unitTypeDisplayName,
      unitTypeDefinition,
      unitDto.convertMultiply,
      unitDto.convertDivide,
      unitDto.dimensionLength,
      unitDto.dimensionWeight,
      unitDto.dimensionTime,
      unitDto.dimensionMoney
    );

    return unitBase;
  }
}
