import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { EstimateAssemblyValidationService } from './estimate-assembly-validation.service';
import { ESTIMATE_LINE_ITEM_BASE_URI } from '@hcworkspace/hcui/takeoff/tokens';

describe('EstimateAssemblyValidationService', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [EstimateAssemblyValidationService, { provide: ESTIMATE_LINE_ITEM_BASE_URI, useFactory: () => 'http://estimatelineitem.service' },],
    });
  });

  it('should be created', () => {
    const service: EstimateAssemblyValidationService = TestBed.inject(EstimateAssemblyValidationService);
    expect(service).toBeTruthy();
  });

  describe('estimateAssemblyExists', () => {
    it('should check for duplicate estimate assembly description', () => {
      const subject: EstimateAssemblyValidationService = TestBed.inject(EstimateAssemblyValidationService);
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);

      let emittedResult = null;
      subject
        .estimateAssemblyExists('item-id', 'estimate-id', 'item-description')
        .subscribe((result) => (emittedResult = result));

        const estimateLineItemURI = TestBed.inject(ESTIMATE_LINE_ITEM_BASE_URI);
        const expectedUrl =
          estimateLineItemURI +
          '/assemblylineitem/records/exists?itemId=item-id&estimateId=estimate-id&itemDescription=item-description&sizeString=size-string';

      const request = httpTestingController.expectOne(expectedUrl);
      expect(request.request.method).toEqual('GET');
      request.flush('true');
      expect(emittedResult).toBeFalsy();
     });
   });
});
