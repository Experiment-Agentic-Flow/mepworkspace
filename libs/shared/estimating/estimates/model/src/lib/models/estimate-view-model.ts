import { Region } from '@hcworkspace/data-models/estimate-models';
import { PhysicalDrawing } from '@hcworkspace/shared/estimating/estimates/model';
import { Industry } from '@hcworkspace/shared/estimating/industries/model';
import { Currency } from '@hcworkspace/shared/legacy/utils-common';
import { Estimate } from './estimate';
import { EstimateStatus } from './estimate-status';
import { LaborUnits } from './labor-units';
import { MeasurementSystem } from './measurement-system';
import { SubJob } from './sub-job.model';

// this model is used to bind the data to the edit and create estimate form
export class EstimateViewModel implements Estimate {
  constructor(user: string) {
    this.name = '';
    this.estimatorName = user;
    this.laborUnits = LaborUnits.TrimbleLabor;
    this.contentLanguage = 'en';
  }

  id: string;
  name: string;
  isDeleted: boolean;
  estimateid: string;
  estimatorName: string;
  dueDate: Date;
  createdDate: Date;
  firstDrawingThumbUri?: string;
  measurementSystem: MeasurementSystem;
  laborUnits: LaborUnits;
  availableLaborUnits: LaborUnits[];
  datePriceUpdateAvailable: Date;
  priceUpdateAvailable: boolean;
  physicalDrawings: PhysicalDrawing[] = [];
  currency: Currency;
  mcaaLaborChosen = false;
  region: Region;
  industry: Industry;
  status: EstimateStatus;
  contentLanguage: string;
  version?: number;
  isModelBased: boolean;
  subJobs?: SubJob[];
  projectId: string;
  projectName: string;
}
