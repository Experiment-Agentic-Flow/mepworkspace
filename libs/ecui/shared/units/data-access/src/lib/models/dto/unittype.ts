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
    if (typeof dimensionLength === "number") {
      this.dimensionLength = dimensionLength;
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
