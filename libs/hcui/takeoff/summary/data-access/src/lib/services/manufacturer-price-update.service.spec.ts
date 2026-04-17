import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideMockStore } from '@ngrx/store/testing';

import { ESTIMATE_LINE_ITEM_BASE_URI } from '@hcworkspace/hcui/takeoff/tokens';
import { ManufacturerPriceUpdateService } from './manufacturer-price-update.service';

describe('ManufacturerPriceUpdateService', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [
        ManufacturerPriceUpdateService,
        { provide: ESTIMATE_LINE_ITEM_BASE_URI, useFactory: () => 'http://estimatelineitem.service' },
        provideMockStore(),
      ],
    });
  });

  it('should be created', () => {
    const subject = TestBed.inject(ManufacturerPriceUpdateService);
    expect(subject).toBeTruthy();
  });

  describe('applyManufacturerPriceUpdates', () => {
    it('should post to correct URL with groupId and estimateId', () => {
      const httpTestingController = TestBed.inject(HttpTestingController);
      const subject = TestBed.inject(ManufacturerPriceUpdateService);
      const groupId = 'test-group';
      const estimateId = 'test-estimate';

      subject.applyManufacturerPriceUpdates(groupId, estimateId).subscribe();
      const estimateLineItemURI = TestBed.inject(ESTIMATE_LINE_ITEM_BASE_URI);
      const expectedUrl = `${estimateLineItemURI}/v1/${estimateId}/components/sync-prices?groupId=${groupId}`;
      const request = httpTestingController.expectOne(expectedUrl);
      expect(request.request.method).toEqual('POST');
      expect(request.request.body).toEqual({});
    });
  });
});
