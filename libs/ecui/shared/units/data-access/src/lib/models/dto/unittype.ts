export class UnitTypeDto {
  id: string;
  typeName: string;
  localizedTypeName: string;
  iconName: string;

  dimensionLength: number;
  dimensionTime: number;
  dimensionWeight: number;
  dimensionMoney: number;  

  constructor(id: string, typeName: string, dimensionLength?: number) {
    this.id = id;
    this.typeName = typeName;
    if (typeof dimensionLength === "number")
      this.dimensionLength = dimensionLength;
  }

  static transitionRepair(unitType: UnitTypeDto) {
    if ( ! unitType.dimensionLength && ! unitType.dimensionTime && ! unitType.dimensionWeight && ! unitType.dimensionMoney) {
      unitType.dimensionLength = 0;
      unitType.dimensionTime = 0;
      unitType.dimensionWeight = 0;
      unitType.dimensionMoney = 0;

      switch (unitType.typeName) {
        case "Length": {
          unitType.dimensionLength = 1;
          break;
        }
        case "Area": {
          unitType.dimensionLength = 2;
          break;
        }
        case "Volume": {
          unitType.dimensionLength = 3;
          break;
        }
        case "Time": {
          unitType.dimensionTime = 1;
          break;
        }
        case "Weight": {
          unitType.dimensionWeight = 1;
          break;
        }
        case "Money": {
          unitType.dimensionMoney = 1;
          break;
        }        
      }
    }
  }  
}

export enum UnitTypeTypeName {
  Number = "Number",
  Count = "Count",
  Length = "Length",
  Area = "Area",
  Volume = "Volume",
  Time = "Time",
  Weight = "Weight",
  Money = "Money",
}
