import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { CustomItemValidationService } from './custom-item-validation.service';
import { ESTIMATE_LINE_ITEM_BASE_URI } from '@hcworkspace/hcui/takeoff/tokens';

describe('CustomItemValidationService', () => {
  beforeEach(() => {
    const configStub = {};

    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [CustomItemValidationService, { provide: ESTIMATE_LINE_ITEM_BASE_URI, useFactory: () => 'http://estimatelineitem.service' },],
    });
  });

  it('should be created', () => {
    const service: CustomItemValidationService = TestBed.inject(CustomItemValidationService);
    expect(service).toBeTruthy();
  });

  describe('customItemExists', () => {
    it('should check for duplicate custom item description', () => {
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
      const subject: CustomItemValidationService = TestBed.inject(CustomItemValidationService);

      let emittedResult = null;
      subject
        .customItemExists('item-id', 'estimate-id', 'item-description', 'size-string')
        .subscribe((result) => (emittedResult = result));

      const estimateLineItemURI = TestBed.inject(ESTIMATE_LINE_ITEM_BASE_URI);
      const expectedUrl =
        estimateLineItemURI +
        '/customlineitem/records/exists?itemId=item-id&estimateId=estimate-id&itemDescription=item-description&sizeString=size-string';

      const request = httpTestingController.expectOne(expectedUrl);
      expect(request.request.method).toEqual('GET');
      request.flush('true');
      expect(emittedResult).toBeTruthy();
    });
  });
});
