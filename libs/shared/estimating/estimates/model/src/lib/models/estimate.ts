import { DiscriminatorIndustry, Region } from '@hcworkspace/data-models/estimate-models';
import { PhysicalDrawing } from '@hcworkspace/shared/estimating/estimates/model';
import { Currency } from '@hcworkspace/shared/legacy/utils-common';
import { EstimateStatus } from './estimate-status';
import { LaborUnits } from './labor-units';
import { MeasurementSystem } from './measurement-system';
import { SubJob } from './sub-job.model';

export interface Estimate {
  id: string; //unique id
  name: string;
  isDeleted: boolean;
  estimateid: string; // the end user creates this value, it's for their use only and it's not to be confused with an identifier
  estimatorName: string;
  dueDate: Date;
  createdDate: Date;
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
  industry: DiscriminatorIndustry;
  status: EstimateStatus;
  contentLanguage: string;
  version?: number;
  isModelBased: boolean;
  subJobs?: SubJob[];
  projectId: string;
}
