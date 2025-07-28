import { EstimateInfoSectionWbs, EstimateInfoSectionEstimate, EstimateInfoSectionClient } from '../dto/estimate';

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

  constructor(stringPayload?: string) {
    if (stringPayload) {
      this.loadFromString(stringPayload);
    }
  }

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
    const json = { misc: {}, estimate: {}, client: {}, wbs: {} };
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
