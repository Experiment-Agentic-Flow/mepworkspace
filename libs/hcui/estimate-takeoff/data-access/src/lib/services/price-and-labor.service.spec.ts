import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { EstimateTakeoffConfig } from '../..';

import { PriceAndLaborService } from './price-and-labor.service';

describe('PriceAndLaborService', () => {
  let service: PriceAndLaborService;
  const config: EstimateTakeoffConfig = <any>{};

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [PriceAndLaborService, { provide: EstimateTakeoffConfig, useFactory: () => config }],
    });
    service = TestBed.inject(PriceAndLaborService);
  });

  it('should be created', () => {
    const service: PriceAndLaborService = TestBed.inject(PriceAndLaborService);
    expect(service).toBeTruthy();
  });
  describe('calculateTotalPriceLabor', () => {
    it('should make an API request to calculate total price labor', () => {
      const config: EstimateTakeoffConfig = TestBed.inject(EstimateTakeoffConfig);
      config.estimateLineItemURI = 'http://estimatelineitem.service';

      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
      const subject: PriceAndLaborService = TestBed.inject(PriceAndLaborService);

      subject.calculateTotalPriceLabor(3, 4, 5, 6).subscribe();

      const request = httpTestingController.expectOne(
        'http://estimatelineitem.service/calculation/totalpricelabor?price=3&labor=4&quantity=5&priceLaborUnit=6&discountMultiplier=1'
      );
      expect(request.request.method).toEqual('GET');
    });

    it('should make an API request with params set to 0 for price, labor, quantity and priceLaborUnit when these values are null', () => {
      const config: EstimateTakeoffConfig = TestBed.inject(EstimateTakeoffConfig);
      config.estimateLineItemURI = 'http://estimatelineitem.service';

      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
      const subject: PriceAndLaborService = TestBed.inject(PriceAndLaborService);

      subject.calculateTotalPriceLabor(null, null, null, null).subscribe();

      const request = httpTestingController.expectOne(
        'http://estimatelineitem.service/calculation/totalpricelabor?price=0&labor=0&quantity=0&priceLaborUnit=0&discountMultiplier=1'
      );
      expect(request.request.method).toEqual('GET');
    });
  });
});
