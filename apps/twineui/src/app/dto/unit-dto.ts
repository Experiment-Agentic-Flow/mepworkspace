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
  aliases: string;
  name: string;
  unitTypeId: string;
  unitSystemId: string;
  sourceValue?: number;
  targetValue?: number;
  defaultConversionUnitId?: string;
  targetUnitId?: string;
  isDeleted?: boolean;

  constructor(id: string, name: string) {
    this.id = id;
    this.name = name;
  }
}
