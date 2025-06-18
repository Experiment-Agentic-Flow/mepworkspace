import { Industry } from '@hcworkspace/shared/estimating/industries/model';
import { Region } from '@hcworkspace/data-models/estimate-models';
import { FormatParse } from '@hcworkspace/ecui/utils-common';
import { Currency } from '@hcworkspace/ecui/utils-common-model';
import {
  EstimateStatus,
  LaborUnits,
  MeasurementSystem,
  SubJob,
  PhysicalDrawing,
} from '@hcworkspace/shared/estimating/estimates/model';
// Shared estimate model
export class SharedEstimate {
  estimateid: string; // the end user creates this value, it's for their use only and it's not to be confused with an identifier
  dueDate: Date;
  firstDrawingThumbUri?: string;
  firstDrawingRotation?: number;
  measurementSystem: MeasurementSystem;
  laborUnits: LaborUnits;
  availableLaborUnits: LaborUnits[];
  priceUpdateAvailable: boolean;
  datePriceUpdateAvailable: Date;
  physicalDrawings: PhysicalDrawing[];
  currency: Currency;
  mcaaLaborChosen: boolean;
  region: Region;
  industry: Industry;
  status: EstimateStatus;
  contentLanguage: string;
  version?: number;
  isModelBased: boolean;
  subJobs?: SubJob[];
}

// Estimate View/input
export class MEPEstimateDto extends SharedEstimate {
  static constraints = {
    name: { minLength: 1, maxLength: 256 },
    size: { maxLength: 18 },
  };
  id: string;
  name: string;
  createdDate: Date;
  modifiedDate: Date;

  isDeleted = false;
  // Stores lastModifiedBy for now since Manta's doesn't have it
  estimatorName: string;
  // TODO: Ask them to add it?
  //lastModifiedBy: string;
  customPayload: string;
  projectId: string;
  projectName: string; // For non-project estimates page only
  // TODO: Project size and unit for above?
}

export class MEPEstimateCustomPayload {
  attributeWbsTypeIds: string[];
  alternateWbsTypeIds: string[];
  alternateBaseEstimateName: string = '';

  constructor(
    public projectSize: number = 0,
    public projectUnit: string = ''
  ) {}

  static fromString(payloadString: string): MEPEstimateCustomPayload {
    const json = JSON.parse(payloadString);
    const payload = new MEPEstimateCustomPayload();
    if (typeof json.projectSize === 'number') {
      payload.projectSize = json.projectSize;
    } else if (typeof json.projectSize === 'string') {
      // fix wrong type
      payload.projectSize = FormatParse.parseFloatFromFormat(json.projectSize, 'V12');
    }

    if (typeof json.projectUnit === 'string') {
      payload.projectUnit = json.projectUnit;
    } else if (typeof json.unitId === 'string') {
      // fix wrong name
      payload.projectUnit = json.unitId;
    }

    if (json.attributeWbsTypeIds) {
      payload.attributeWbsTypeIds = json.attributeWbsTypeIds;
    }
    if (json.alternateWbsTypeIds) {
      payload.alternateWbsTypeIds = json.alternateWbsTypeIds;
    }

    return payload;
  }

  toString(): string {
    return JSON.stringify({
      projectSize: this.projectSize,
      projectUnit: this.projectUnit,
      attributeWbsTypeIds: this.attributeWbsTypeIds,
      alternateWbsTypeIds: this.alternateWbsTypeIds,
    });
  }
}

export class CreateMEPEstimateDto {
  customPayload: string;

  constructor(
    public estimatorName: string,
    public name: string,
    public projectId?: string
  ) {}

  // It's DTO's unit
  initPayload(size: number, unit: string) {
    const payload = new MEPEstimateCustomPayload(size, unit);
    this.customPayload = payload.toString();
  }
}

export class EstimateInfoSectionEstimate {
  attributeWbsTypeIds: string[] = [];
  alternateWbsTypeIds: string[] = [];
  alternateBaseEstimateName = "";
  projectSize = 0;
  projectUnit = "";
  projectCode = "";
  projectDuration = "";
  estimator = "";
  estimateType = "";
  estimateStatus = "";
  bidStatus = "";
  startDate = "";
  bidDueDate = "";
}

export class EstimateInfoSectionClient {
  name = "";
  contact = "";
  address1 = "";
  address2 = "";
  city = "";
  stateOrProvince = "";
  postalCode = "";
  country = "";
  phoneNumber = "";
  faxNumber = "";
  emailAddress = "";
  websiteAddress = "";
}
