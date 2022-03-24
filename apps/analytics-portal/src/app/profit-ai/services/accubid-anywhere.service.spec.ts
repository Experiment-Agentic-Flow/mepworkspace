import { TestBed } from '@angular/core/testing';
import accubidAnywhereAllFieldsArray from '../../../../src/assets/testing/accubid-anywhere-all-fields-array';
import accubidAnywhereAllFieldsPayload from '../../../../src/assets/testing/accubid-anywhere-all-fields-payload';
import { EstimateRequest } from '../models/estimate-request';
import { InterpreterMode } from '../models/interpreter-mode';

import { AccubidAnywhereService } from './accubid-anywhere.service';

describe('AccubidAnywhereService', () => {
  let service: AccubidAnywhereService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(AccubidAnywhereService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should parse an array with all required fields', () => {

    const parsedOutput = service.parseAccubidAnywhereUpload(accubidAnywhereAllFieldsArray);

    expect(JSON.stringify(parsedOutput)).toEqual(JSON.stringify(accubidAnywhereAllFieldsPayload));
  });

  it('should turn a payload into an estimate request', () => {
    const payload = service.parseAccubidAnywhereUpload(accubidAnywhereAllFieldsArray);
    const request = service.getEstimateRequest(payload, 1234);

    const expected = new EstimateRequest();
    expected.contractAmt = 1234;
    expected.customerId = 1234;
    expected.estimatedCost = 1234;
    expected.estimatedLaborCost = 1234;
    expected.estimatedMaterialCost = 1234;
    expected.jobDescription = 'Name';
    expected.jobLocation = '';
    expected.payload = JSON.stringify(payload);
    expected.payloadType = InterpreterMode[InterpreterMode.accubidAnywhere];
    expected.startDate = '2015-05-17';
    expect(request).toEqual(expected);
  });
});
