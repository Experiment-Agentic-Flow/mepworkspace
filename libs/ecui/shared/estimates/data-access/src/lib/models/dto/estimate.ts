import { FieldPath } from '@hcworkspace/ecui/utils-common';
// Shared estimate model
import { EstimateViewModel } from '@hcworkspace/shared/estimating/estimates/model';

export class MEPEstimateDto extends EstimateViewModel {
  static constraints = {
    name: { minLength: 1, maxLength: 256 },
  };

  constructor(user = "") {
    super(user);
  }
  
  // this is missing from EstimateViewModel/EstimateInfo even though it exists on the EstimateData service's EstimateDomain class
  modifiedDate: Date;

  // this is also missing from EstimateViewModel/EstimateInfo but EstCon is probably the only user of this field
  customPayload: string;
}


// these are settings that exist in the EstCon estimate but not in the MEPEstimate
export class MEPEstimateCustomPayloadMisc {
  createdBy: string = "";
  lastModifiedBy: string = "";
  createdById: string = "";
  lastModifiedById: string = "";
}

export class MEPEstimateCustomPayload {
  misc = new MEPEstimateCustomPayloadMisc();
  wbs = new EstimateInfoSectionWbs();
  estimate = new EstimateInfoSectionEstimate();
  client = new EstimateInfoSectionClient();

  constructor(
  ) {}

  loadFromString(payloadString: string) {
    const json = JSON.parse(payloadString);
    if (json.misc)
      Object.assign(this.misc, json.misc);
    if (json.estimate)
      Object.assign(this.estimate, json.estimate);
    if (json.client)
      Object.assign(this.client, json.client);
    if (json.wbs)
      Object.assign(this.wbs, json.wbs);
  }

  toString(): string {
    const json = { misc: {}, estimate: {}, client: {}, wbs: {}};
    const sectionkeys = Object.keys(json);
    sectionkeys.forEach((sectionkey) => {
      if (this[sectionkey]) {
        json[sectionkey] = {};
        Object.keys(this[sectionkey]).forEach((key) => {
          if (this[sectionkey][key]) {
            json[sectionkey][key] = this[sectionkey][key];
          }
        });
      }
    });

    return JSON.stringify(json);
  }
}

export class CreateMEPEstimateDto extends MEPEstimateDto {
  constructor(
    estimator: string,
    name: string,
    projectId?: string
  ) {
    super();
    this.name = name;
    this.estimatorName = estimator;
    this.projectId = projectId;
  }

  // It's DTO's unit
  initPayload(size: number, unit: string) {
    const payload = new MEPEstimateCustomPayload();

    payload.estimate.projectSize = size;
    payload.estimate.projectUnit = unit;
    this.customPayload = payload.toString();
  }
}

// these are settings that the user manages through the EstimateInfo "Estimate" tab, but not including the name or creation/modification dates etc properties

export class EstimateInfoSectionEstimate {
  projectSize = 0;
  projectUnit = "";
  projectCode = "";
  projectDuration = "";
  estimator = "";
  estimateType = "";
  estimateStatus = "";
  bidStatus = "";
  startDate: Date;
  bidDueDate: Date;
}

// these are settings that the user manages through the EstimateInfo client tab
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

// these are settings that the user does not access through EstimateInfo, but are related to WBSes (the alternate is managed as a WBS)
export class EstimateInfoSectionWbs {
  attributeWbsTypeIds: string[] = [];
  // A WBS can be an alternate in estimate A but not in B, so store type IDs here. Storing alternate status/others is FU.
  alternateWbsTypeIds: string[] = [];
  alternateBaseEstimateName: string; 
}

// this mediates between MEPEstimateDto and EstCon's Estimate native class
export class MEPEstimate {
  readonly fieldPathEstimate = "estimateInfo.sections.estimate.";
  readonly fieldPathClient = "estimateInfo.sections.client.";
  readonly fieldPathWbs = "estimateInfo.sections.wbs.";
  readonly fieldPathMisc = "estimateInfo.misc.";

  mepEstimateDto: MEPEstimateDto;
  payload = new MEPEstimateCustomPayload();

  constructor(mepEstimateDto?: MEPEstimateDto) {
    if (mepEstimateDto) {
      this.mepEstimateDto = mepEstimateDto;
    } else {
      this.mepEstimateDto = new MEPEstimateDto();
    }

    if (this.mepEstimateDto?.customPayload)
      this.payload.loadFromString(this.mepEstimateDto.customPayload);
  }

  setFieldValue(fieldName: string, value: number | string | boolean | Date) {
    if (fieldName.startsWith(this.fieldPathEstimate)) {
      this.setPayloadEstimateProperty(fieldName.replace(this.fieldPathEstimate, ""), value);
    } else if (fieldName.startsWith(this.fieldPathClient)) {
      this.setPayloadClientProperty(fieldName.replace(this.fieldPathClient, ""), value);
    } else if (fieldName.startsWith(this.fieldPathWbs)) {
      this.setPayloadWbsProperty(fieldName.replace(this.fieldPathWbs, ""), value);
    } else if (fieldName.startsWith(this.fieldPathMisc)) {
      this.setPayloadMiscProperty(fieldName.replace(this.fieldPathMisc, ""), value);
    } else {
      FieldPath.setValueFromPropertyPath(this, fieldName.replace("estimateInfo.", ""), value);
    }
  } 

  // these properties map to MEP's estimate record
  set id(value: string) { this.mepEstimateDto.id = value; }
  get id(): string { return this.mepEstimateDto.id; }
  
  set projectId(value: string) { this.mepEstimateDto.projectId = value; }
  get projectId(): string { return this.mepEstimateDto.projectId; }

  set name(value: string) { this.mepEstimateDto.name = value; }
  get name(): string { return this.mepEstimateDto.name; }

  set createdOn(value: Date) { this.mepEstimateDto.createdDate = value; }
  get createdOn(): Date { return this.mepEstimateDto.createdDate; }

  set lastModifiedOn(value: Date) { this.mepEstimateDto.modifiedDate = value; }
  get lastModifiedOn(): Date { return this.mepEstimateDto.modifiedDate; }

  // these properties don't exist on the MEP's estimate record
  set createdBy(value: string) { this.setPayloadMiscProperty(FieldPath.nameof<MEPEstimate>("createdBy"), value); }
  get createdBy(): string { return this.getPayloadMiscProperty(FieldPath.nameof<MEPEstimate>("createdBy")) as string; }
  set createdById(value: string) { this.setPayloadMiscProperty(FieldPath.nameof<MEPEstimate>("createdById"), value); }
  get createdById(): string { return this.getPayloadMiscProperty(FieldPath.nameof<MEPEstimate>("createdById")) as string; }
  
  set lastModifiedBy(value: string) { this.setPayloadMiscProperty(FieldPath.nameof<MEPEstimate>("lastModifiedBy"), value); }
  get lastModifiedBy(): string { return this.getPayloadMiscProperty(FieldPath.nameof<MEPEstimate>("lastModifiedBy")) as string; }
  set lastModifiedById(value: string) { this.setPayloadMiscProperty(FieldPath.nameof<MEPEstimate>("lastModifiedById"), value); }
  get lastModifiedById(): string { return this.getPayloadMiscProperty(FieldPath.nameof<MEPEstimate>("lastModifiedById")) as string; }

  setPayloadEstimateProperty(fieldName: string, value: any) {
    const path = FieldPath.makeObjectPath(FieldPath.nameof<MEPEstimateCustomPayload>("estimate"), fieldName);
    this.setPayloadProperty(path, value)
    // we shadow some of these fields in the MEPEstimateDto
    if (fieldName === FieldPath.nameof<EstimateInfoSectionEstimate>("estimator")) {
      this.mepEstimateDto.estimatorName = value;      
    } 
  }

  setPayloadClientProperty(fieldName: string, value: any) {
    const path = FieldPath.makeObjectPath(FieldPath.nameof<MEPEstimateCustomPayload>("client"), fieldName);
    this.setPayloadProperty(path, value)
  }

  setPayloadMiscProperty(fieldName: string, value: any) {
    const path = FieldPath.makeObjectPath(FieldPath.nameof<MEPEstimateCustomPayload>("misc"), fieldName);
    this.setPayloadProperty(path, value)
  }
  
  setPayloadWbsProperty(fieldName: string, value: any) {
    const path = FieldPath.makeObjectPath(FieldPath.nameof<MEPEstimateCustomPayload>("wbs"), fieldName);
    this.setPayloadProperty(path, value)
  }

  getPayloadMiscProperty(fieldName: string): any {
    const path = FieldPath.makeObjectPath(FieldPath.nameof<MEPEstimateCustomPayload>("misc"), fieldName);
    return this.getPayloadProperty(path)
  }

  getPayloadWbsProperty(fieldName: string): any {
    const path = FieldPath.makeObjectPath(FieldPath.nameof<MEPEstimateCustomPayload>("wbs"), fieldName);
    return this.getPayloadProperty(path)
  }  
 
  setPayloadProperty(fieldName: string, value: string | number | boolean | string[] | Date) {
    FieldPath.setValueFromPropertyPath(this.payload, fieldName, value);
    this.mepEstimateDto.customPayload = this.payload.toString();
  }

  getPayloadProperty(fieldName: string): string | number | boolean | string[] | Date {
    return FieldPath.getValueFromPropertyPath(this.payload, fieldName);
  }
}

