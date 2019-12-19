// Unit View/input
export class UnitDto {
  static constraints = {
    unit: {
      minLength: 1,
      maxLength: 15
    },
    aliases: {
      minLength: 1,
      maxLength: 15
    },
    name: {
      minLength: 0,
      maxLength: 15
    }
  };

  id: string;
  unit: string;
  name: string;
  definition: string;
  unitTypeId: string;
  unitSystemId: string;
  isDefault: boolean;
  abbreviations: string;
  defaultConversionUnitID: string;
  isDeleted: boolean;
  isBaseUnit: boolean;

  constructor() {
  }
}
