import { PriceLaborPayload, PriceLaborTotalResponse, SharedFeatureConfig } from '@hcworkspace/hcui/shared/feature';
import { PriceLaborService } from './price-labor.service';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';

describe('PriceLaborService', () => {
  let service: PriceLaborService;
  const config: SharedFeatureConfig = <any>{};

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [PriceLaborService, { provide: SharedFeatureConfig, useFactory: () => config }],
    });
    service = TestBed.inject(PriceLaborService);
  });

  it('should be created', () => {
    const service: PriceLaborService = TestBed.inject(PriceLaborService);
    expect(service).toBeTruthy();
  });

  describe('calculateTotalPriceLabor', () => {
    it('should make an API request to calculate total price labor', () => {
      const config: SharedFeatureConfig = TestBed.inject(SharedFeatureConfig);
      config.estimateLineItemURI = 'http://estimatelineitem.service';

      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
      const subject: PriceLaborService = TestBed.inject(PriceLaborService);
      const totalResponse: PriceLaborTotalResponse = { totalPrice: 25, totalLabor: 50 };

      const totals = [];
      subject
        .calculateTotalPriceLabor(new PriceLaborPayload(10, 20, 5, 2))
        .subscribe((response) => totals.push(response));

      const request = httpTestingController.expectOne(
        'http://estimatelineitem.service/calculation/totalpricelabor?price=10&labor=20&quantity=5&priceLaborUnit=2&discountMultiplier=1'
      );
      request.flush(totalResponse);

      expect(totals[0]).toBeDefined();
      expect(totals[0]).toEqual(totalResponse);
      expect(request.request.method).toEqual('GET');
    });

    it('should make an API request with params set to 0 for price, labor, quantity and  1 for priceLaborUnit when these values are null', () => {
      const config: SharedFeatureConfig = TestBed.inject(SharedFeatureConfig);
      config.estimateLineItemURI = 'http://estimatelineitem.service';

      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
      const subject: PriceLaborService = TestBed.inject(PriceLaborService);
      const mockErrorResponse = { status: 400 };

      let errors = [];
      subject
        .calculateTotalPriceLabor(new PriceLaborPayload(null, null, null, null))
        .subscribe((response) => errors.push(response));

      const request = httpTestingController.expectOne(
        'http://estimatelineitem.service/calculation/totalpricelabor?price=0&labor=0&quantity=0&priceLaborUnit=1&discountMultiplier=1'
      );
      request.flush(mockErrorResponse);

      expect(errors[0]).toBeDefined();
      expect(errors[0]).toEqual(mockErrorResponse);
      expect(request.request.method).toEqual('GET');
    });
  });
});
