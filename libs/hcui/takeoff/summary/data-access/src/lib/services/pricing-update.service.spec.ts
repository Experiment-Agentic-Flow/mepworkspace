import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideMockStore } from '@ngrx/store/testing';

import { ESTIMATE_LINE_ITEM_BASE_URI } from '@hcworkspace/hcui/takeoff/tokens';
import { PricingUpdateService } from './pricing-update.service';

describe('PricingUpdateService', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [
        PricingUpdateService,
        { provide: ESTIMATE_LINE_ITEM_BASE_URI, useFactory: () => 'http://estimatelineitem.service' },
        provideMockStore(),
      ],
    });
  });

  it('should be created', () => {
    const subject = TestBed.inject(PricingUpdateService);
    expect(subject).toBeTruthy();
  });

  describe('applyPricingUpdates', () => {
    it('should post to correct URL with groupId and estimateId', () => {
      const httpTestingController = TestBed.inject(HttpTestingController);
      const subject = TestBed.inject(PricingUpdateService);
      const pricingRequestId = 'test-group';
      const estimateId = 'test-estimate';

      subject.applyPricingUpdates(pricingRequestId, estimateId, false).subscribe();
      const estimateLineItemURI = TestBed.inject(ESTIMATE_LINE_ITEM_BASE_URI);
      const expectedUrl = `${estimateLineItemURI}/v1/${estimateId}/components/sync-prices?groupId=${pricingRequestId}&overwriteEstimatePrices=false`;
      const request = httpTestingController.expectOne(expectedUrl);
      expect(request.request.method).toEqual('POST');
      expect(request.request.body).toEqual({});
    });
  });
});
