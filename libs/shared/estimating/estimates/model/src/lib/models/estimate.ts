import { DiscriminatorIndustry, PhysicalDrawing, Region } from '@hcworkspace/data-models/estimate-models';
import { Currency } from '@hcworkspace/shared/legacy/utils-common';
import { EstimateStatus } from './estimate-status';
import {LaborUnits} from '@hcworkspace/hcui/old-takeoff/model';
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
}
