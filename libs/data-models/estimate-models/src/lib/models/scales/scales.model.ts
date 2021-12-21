import { UnitOfMeasure } from "@hcworkspace/data-models/estimate-models";
import { ScaleType } from "./scale-type";

export interface Scale {
  id: string;
  identifier?: Platformidentifier | any;
  name: string;
  screenLength: number;
  screenUnitType?: string;
  screenUoM?: UnitOfMeasure,
  drawingLength: number;
  drawingUnitType?: string;
  drawingUoM?: UnitOfMeasure,
  category?: string;
  createdOn?: Date;
  createdBy?: string;
  scaleType?: ScaleType | 'NoScale';
  drawingId?: string;
  order?: number;
}
export interface Platformidentifier {
  customerId: string;
  applicationId: string
}
