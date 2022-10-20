
import { ScaleType } from "./scale-type";
import { UnitOfMeasure } from "./uom-model";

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
  scaleType?: ScaleType;
  drawingId?: string;
}
export interface Platformidentifier {
  customerId: string;
  applicationId: string
}
