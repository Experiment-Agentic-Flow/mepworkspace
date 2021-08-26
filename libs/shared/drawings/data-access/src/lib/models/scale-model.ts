import { UnitOfMeasure } from "@hcworkspace/data-models/estimate-models";

export interface Scale {
  id:string,
  identifier?: any,
  drawingId?: string,
  name?:string,
  screenLength?:number,
  screenUoM?: UnitOfMeasure,
  screenUnitType?:string;
  drawingLength?:number,
  drawingUoM?:UnitOfMeasure,
  drawingUnitType?:string;
  order?: number,
  scaleType?:any
}

export enum SCALE_TYPE {
  Architectural = 0,
  Engineering = 1,
  Metric = 2,
  Calibrated = 3,
  NoScale = 4
}
