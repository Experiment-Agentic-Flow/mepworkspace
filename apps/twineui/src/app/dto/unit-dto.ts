// Unit View/input
export class UnitDto {
  static constraints = {
    unit: {
      minLength: 3,
      maxLength: 15
    },
    aliases: {
      minLength: 3,
      maxLength: 15
    },
    name: {
      minLength: 3,
      maxLength: 15
    }
  };

  id: string;
  unit: string;
  name: string;
  unitTypeId: string;
  unitSystemId: string;
  isDefault: boolean;
  abbreviations: string[];
  sourceValue?: number;
  targetValue?: number;
  defaultConversionUnitId?: string;
  targetUnitId?: string;
  isDeleted?: boolean;

  constructor() {
  }
}
