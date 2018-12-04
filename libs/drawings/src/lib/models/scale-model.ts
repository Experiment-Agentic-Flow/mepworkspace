export interface Scale {
  id:string,
  Name:string,
  ScreenLength:string,
  ScreenUoM: UnitOfMeasure,
  DrawingLength:string,
  DrawingUoM:UnitOfMeasure,
  Order: number,
  ScaleType:SCALE_TYPE
}

export interface UnitOfMeasure {
  id: string;
  name: string;
  abbreviation: string;
}

export enum SCALE_TYPE {
  Architectural = 0,
  Engineering = 1,
  Metric = 2,
  Calibrated = 3,
  NoScale = 4
}
