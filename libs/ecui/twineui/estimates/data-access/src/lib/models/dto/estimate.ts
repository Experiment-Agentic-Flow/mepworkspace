import { FormatParse } from "@hcworkspace/ecui/utils-common";
import { Estimate } from '@hcworkspace/shared/estimates/model';

// Estimate View/input
export interface MEPEstimateDto extends Estimate{
  id: string;
  name: string;
  createdDate: Date;
  modifiedDate: Date;

  isDeleted: boolean;
  // Stores lastModifiedBy for now since Manta's doesn't have it
  estimatorName: string;
  // TODO: Ask them to add it?
  lastModifiedBy: string;
  customPayload: string;
  projectId: string;
  projectName?: string;  // For non-project estimates page only
  // TODO: Project size and unit for above?
}

export class EcuiEstimateDto {
    static constraints = {
    name: { minLength: 1, maxLength: 256 },
    //size: { maxLength: 18 }
  };
}

export class MEPEstimateCustomPayload {
  attributeWbsTypeIds: string[];
  alternateWbsTypeIds: string[];
  alternateBaseEstimateName: string = "";

  constructor(public projectSize: number = 0, public projectUnit: string = '') {}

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
      alternateWbsTypeIds: this.alternateWbsTypeIds
    });
  }
}

export class CreateMEPEstimateDto {
  customPayload: string;

  constructor(public estimatorName: string, public name: string, public projectId?: string) {}

  // It's DTO's unit
  initPayload(size: number, unit: string) {
    const payload = new MEPEstimateCustomPayload(size, unit);
    this.customPayload = payload.toString();
  }
}
