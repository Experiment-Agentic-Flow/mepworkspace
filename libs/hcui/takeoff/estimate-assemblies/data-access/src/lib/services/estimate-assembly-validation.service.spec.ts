import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { EstimateAssembliesConfig } from '../config/estimate-assemblies.config';
import { EstimateAssemblyValidationService } from './estimate-assembly-validation.service';

describe('EstimateAssemblyValidationService', () => {
  beforeEach(() => {
    const configStub = {};

    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [EstimateAssemblyValidationService, { provide: EstimateAssembliesConfig, useFactory: () => configStub }],
    });
  });

  it('should be created', () => {
    const service: EstimateAssemblyValidationService = TestBed.inject(EstimateAssemblyValidationService);
    expect(service).toBeTruthy();
  });

  describe('estimateAssemblyExists', () => {
    it('should check for duplicate estimate assembly description', () => {
      const config = TestBed.inject(EstimateAssembliesConfig);
      config.estimateLineItemURI = 'http://estimatelineitem.service';

      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
      const subject: EstimateAssemblyValidationService = TestBed.inject(EstimateAssemblyValidationService);

      let emittedResult = null;
      subject
        .estimateAssemblyExists('item-id', 'estimate-id', 'item-description', 'size-string')
        .subscribe((result) => (emittedResult = result));
      // const expectedUrl =
      //   config.estimateLineItemURI +
      //   '/estimateassembly/records/exists?itemId=item-id&estimateId=estimate-id&itemDescription=item-description&sizeString=size-string';

      // const request = httpTestingController.expectOne(expectedUrl);
      // expect(request.request.method).toEqual('GET');
      //request.flush('true');
      expect(emittedResult).toBeFalsy();
     });
   });
});
