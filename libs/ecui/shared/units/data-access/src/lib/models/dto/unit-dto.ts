// Unit View/input
export class UnitDto {
  static constraints = {
    code: {
      minLength: 1,
      maxLength: 15
    },
    // aliases: {
    //   minLength: 1,
    //   maxLength: 15
    // },
    name: {
      minLength: 0,
      maxLength: 35
    }
  };

  id: string;
  
  // this should be removed, replaced by "code"
  //unit: string;
  
  name: string;
  definition: string;
  unitTypeId: string;
  
  // this should be removed, replaced by "systemIndex"
  unitSystemId: string;
  
  isDefault: boolean;  //not sure what this is for

  // this should be removed, replaced by "aliases"
  //abbreviations: string;

  // this should be removed, replaced by "defaultConversionUnitCode"
  //defaultConversionUnitID: string;

  isDeleted: boolean;
  isBaseUnit: boolean;

  // reworked fields
  code: string;
  defaultConversionUnitCode: string;
  unitSystemIndex: number;
  aliasCodes: string;
  convertMultiply: number;
  convertDivide: number;
  dimensionLength: number;
  dimensionTime: number;
  dimensionWeight: number;
  dimensionMoney: number;


  static transitionRepair(
    unitDto: UnitDto, 
    allUnits: {code: string; id: string}[], 
    allUnitTypes: {typeName: string; id: string; dimensionLength: number; dimensionTime: number; dimensionWeight: number, dimensionMoney: number}[]) {
    
    if (unitDto.code == undefined)
      unitDto.code = unitDto["unit"] ?? "";

    if (unitDto.aliasCodes == undefined && unitDto["abbreviations"])
      unitDto.aliasCodes = unitDto["abbreviations"] ?? "";

    if ( ! unitDto.aliasCodes && unitDto["abbreviations"])
      unitDto.aliasCodes = unitDto["abbreviations"] ?? "";

    if (allUnitTypes) {
      const unitType = allUnitTypes.find(ut => ut.id == unitDto.unitTypeId);

      if (unitType) {
        unitDto.dimensionLength = unitType.dimensionLength;
        unitDto.dimensionTime = unitType.dimensionTime;
        unitDto.dimensionWeight = unitType.dimensionWeight;
        unitDto.dimensionMoney = unitType.dimensionMoney;
      }
    }

    if ( ! unitDto.defaultConversionUnitCode && unitDto["defaultConversionUnitID"] && allUnits) {
      let finddef = allUnits.find(elem2 => elem2.id == unitDto["defaultConversionUnitID"]);
      if (finddef)
        unitDto.defaultConversionUnitCode = finddef.code ?? finddef["unit"];
    }      

    // if (unitDto.dimensionLength == 0 && unitDto.dimensionTime == 1 && unitDto.dimensionWeight == 0 && unitDto.dimensionMoney == 0) {
    //   unitDto.isDefault = false;
    // }
  }
  
}
