import { CreateEstimateDataModel } from "../../page-models/estimates/create-estimate.page";

export class NameHandler {
  constructor() { }

  generateUniqueName(estimate: CreateEstimateDataModel, name: string, id: string): CreateEstimateDataModel {
    const dateFormat = require('dateformat');

    const testEstimate = {
      ...estimate, estimateName: `${name}-${dateFormat(new Date(), "ddmmyyyy-HH:MM:ss").toString()}`,
      estimateId: `${id}-${dateFormat(new Date(), "ddmmyyyy-HH:MM:ss").toString()}`,
      bidDateTime: dateFormat(new Date(), "mm/dd/yyyy").toString(),
    }
    return testEstimate;
  }
}