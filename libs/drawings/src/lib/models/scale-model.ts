import { UnitOfMeasure } from "./uom-model";

export interface Scale {
  id:string,
  identifier?: any,
  drawingId?: string,
  name?:string,
  screenLength?:number,
  screenUoM?: UnitOfMeasure,
  drawingLength?:number,
  drawingUoM?:UnitOfMeasure,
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
