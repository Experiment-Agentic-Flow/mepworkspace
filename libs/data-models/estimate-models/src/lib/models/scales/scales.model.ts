import { UnitOfMeasure } from "@hcworkspace/data-models/estimate-models";

export interface Scale {
  id: string;
  identifier?: Platformidentifier;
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
  scaleType?: string;
  drawingId?: string;
}
export interface Platformidentifier {
  customerId: string;
  applicationId: string
}
