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

  describe('manufacturerPricingUpdate', () => {
    [true, false].forEach((acceptMockPriceUpdates) => {
      it('should call httpClient get with correct URL', () => {
        const httpTestingController = TestBed.inject(HttpTestingController);
        const subject = TestBed.inject(ManufacturerPriceUpdateService);

        subject.manufacturerPricingUpdate('groupId', 'estimateId', acceptMockPriceUpdates).subscribe();
        const estimateLineItemURI = TestBed.inject(ESTIMATE_LINE_ITEM_BASE_URI);
        const expectedUrl = estimateLineItemURI + '/price/applymanufacturerupdates';
        const request = httpTestingController.expectOne(expectedUrl);
        expect(request.request.method).toEqual('POST');
        expect(request.request.headers.get('isMock')).toEqual(acceptMockPriceUpdates.toString());
      });
    });
  });

  describe('updateManufacturerPrices', () => {
    it('should call httpClient get with correct URL', () => {
      const httpTestingController = TestBed.inject(HttpTestingController);
      const subject = TestBed.inject(ManufacturerPriceUpdateService);
      const manufacturerPrices = [{ itemId: '1', unitPrice: 10 }];

      subject.updateManufacturerPrices(manufacturerPrices).subscribe();
      const estimateLineItemURI = TestBed.inject(ESTIMATE_LINE_ITEM_BASE_URI);
      const expectedUrl = estimateLineItemURI + '/price/updatemanufacturerprices';
      const request = httpTestingController.expectOne(expectedUrl);
      expect(request.request.method).toEqual('POST');
      expect(request.request.body).toEqual(manufacturerPrices);
    });
  });

  describe('applyManufacturerPriceUpdates', () => {
    it('should call httpClient get with correct URL', () => {
      const httpTestingController = TestBed.inject(HttpTestingController);
      const subject = TestBed.inject(ManufacturerPriceUpdateService);
      const manufacturerPrices = { groupId: 'groupId', estimateId: 'estimateId', requestId: 'requestId' };

      subject.applyManufacturerPriceUpdates('groupId', 'estimateId', 'requestId').subscribe();
      const estimateLineItemURI = TestBed.inject(ESTIMATE_LINE_ITEM_BASE_URI);
      const expectedUrl = estimateLineItemURI + '/price/applymanufacturerpriceupdates';
      const request = httpTestingController.expectOne(expectedUrl);
      expect(request.request.method).toEqual('POST');
      expect(request.request.body).toEqual(manufacturerPrices);
    });
  });
});
