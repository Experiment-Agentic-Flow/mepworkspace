import { CustomItemValidationService } from './custom-item-validation.service';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { CustomItemsConfig } from '../config/custom-items.config';


describe('CustomItemValidationService', () => {

  beforeEach(() => {
    const configStub = {};

    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [
        CustomItemValidationService,
        { provide: CustomItemsConfig, useFactory: () => configStub },
      ],
    });
  });

  it('should be created', () => {
    const service: CustomItemValidationService = TestBed.inject(CustomItemValidationService);
    expect(service).toBeTruthy();
  });

  describe('customItemExists', () => {
    it('should check for duplicate custom item description', () => {
      const config = TestBed.inject(CustomItemsConfig);
      config.estimateLineItemURI = 'http://estimatelineitem.service';

      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
      const subject: CustomItemValidationService = TestBed.inject(CustomItemValidationService);

      let emittedResult = null;
      subject
        .customItemExists('item-id', 'estimate-id', 'item-description', 'size-string')
        .subscribe((result) => (emittedResult = result));

      const expectedUrl =
        config.estimateLineItemURI +
        '/customlineitem/records/exists?itemId=item-id&estimateId=estimate-id&itemDescription=item-description&sizeString=size-string';

      const request = httpTestingController.expectOne(expectedUrl);
      expect(request.request.method).toEqual('GET');
      request.flush('true');
      expect(emittedResult).toBeTruthy();
    });
  });
});
