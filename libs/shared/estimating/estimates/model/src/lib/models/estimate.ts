import { Region } from '@hcworkspace/data-models/estimate-models';
import { EstimateInfo, PhysicalDrawing } from '@hcworkspace/shared/estimating/estimates/model';
import { Currency } from '@hcworkspace/shared/legacy/utils-common';
import { LaborUnits } from './labor-units';
import { MeasurementSystem } from './measurement-system';
import { SubJob } from './sub-job.model';

export interface Estimate extends EstimateInfo {
  isDeleted: boolean;
  estimateid: string; // the end user creates this value, it's for their use only and it's not to be confused with an identifier  that is used in the backend
  firstDrawingThumbUri?: string;
  firstDrawingRotation?: number;
  measurementSystem: MeasurementSystem;
  laborUnits: LaborUnits;
  availableLaborUnits: LaborUnits[];
  priceUpdateAvailable: Boolean;
  datePriceUpdateAvailable: Date;
  physicalDrawings: PhysicalDrawing[];
  currency: Currency;
  mcaaLaborChosen: boolean;
  region: Region;
  contentLanguage: string;
  version?: number;
  isModelBased: boolean;
  subJobs?: SubJob[];
}
