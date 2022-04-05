import { Injectable } from '@angular/core';
import { EstimateRequest } from '../../../src/app/profit-ai/models/estimate-request';

@Injectable({
  providedIn: 'root'
})
export class MockEstimateRequestService {

  constructor() { }

  public doesHaveMissingFields(estimateRequest: EstimateRequest): boolean {
    return false;
  }

  public isEmptyOrMissing(value: any): boolean {
    return false;
  }

  public isNumeric(value: any): boolean {
    return false;
  }

  public isString(value: any): boolean {
    return false;
  }
}
