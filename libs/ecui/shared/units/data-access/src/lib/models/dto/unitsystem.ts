export class UnitSystemDto {
  id: string;
  systemName: string;
  systemIndex: number;
  localizedSystemName: string;

  constructor(id: string, systemName: string) {
    this.id = id;
    this.systemName = systemName;

    this.systemIndex = UnitSystemIndex.None;
    if (this.systemName == UnitSystemName.Metric && this.systemIndex != UnitSystemIndex.Metric) {
      this.systemIndex = UnitSystemIndex.Metric;
    } else if (this.systemName == UnitSystemName.USCustomary && this.systemIndex != UnitSystemIndex.USCustomary) {
      this.systemIndex = UnitSystemIndex.USCustomary;
    }
  }
}


export enum UnitSystemIndex {
  None = 0,
  Metric = 1,
  USCustomary = 2
}

export class UnitSystemName {
  static None = "None";
  static Metric = "Metric";
  static USCustomary = "US Customary";
}
