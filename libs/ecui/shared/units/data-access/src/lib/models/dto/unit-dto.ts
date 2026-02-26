// Unit View/input
export class UnitDto {
  static constraints = {
    code: {
      minLength: 1,
      maxLength: 15,
    },
    // aliases: {
    //   minLength: 1,
    //   maxLength: 15
    // },
    name: {
      minLength: 0,
      maxLength: 35,
    },
  };

  id: string;

  // this should be removed, replaced by "code"
  //unit: string;

  name: string;
  definition: string;
  unitTypeId: string;

  // this should be removed, replaced by "systemIndex"
  unitSystemId: string;

  isDefault: boolean;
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
}
