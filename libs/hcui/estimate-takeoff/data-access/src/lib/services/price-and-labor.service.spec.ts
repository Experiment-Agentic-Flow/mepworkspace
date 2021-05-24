import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { async, TestBed } from '@angular/core/testing';
import { EstimateTakeoffConfig } from '../..';
import { PriceLaborTotalResponse } from '../models/price-labor-total-response';

import { PriceAndLaborService } from './price-and-labor.service';

fdescribe('PriceAndLaborService', () => {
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
      const totalResponse: PriceLaborTotalResponse = { totalPrice: 25, totalLabor: 50 };

      let totals = [];
      subject.calculateTotalPriceLabor(10, 20, 5, 2).subscribe((response) => totals.push(response));

      const request = httpTestingController.expectOne(
        'http://estimatelineitem.service/calculation/totalpricelabor?price=10&labor=20&quantity=5&priceLaborUnit=2&discountMultiplier=1'
      );
      request.flush(totalResponse);

      expect(totals[0]).toBeDefined();
      expect(totals[0]).toEqual(totalResponse);
      expect(request.request.method).toEqual('GET');
    });

    it('should make an API request with params set to 0 for price, labor, quantity and priceLaborUnit when these values are null', () => {
      // https://angular.io/guide/http#testing-http-requests
      const config: EstimateTakeoffConfig = TestBed.inject(EstimateTakeoffConfig);
      config.estimateLineItemURI = 'http://estimatelineitem.service';

      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
      const subject: PriceAndLaborService = TestBed.inject(PriceAndLaborService);
      const mockErrorResponse = { status: 400 };

      let errors = [];
      subject.calculateTotalPriceLabor(null, null, null, null).subscribe((response) => errors.push(response));

      const request = httpTestingController.expectOne(
        'http://estimatelineitem.service/calculation/totalpricelabor?price=0&labor=0&quantity=0&priceLaborUnit=0&discountMultiplier=1'
      );
      request.flush(mockErrorResponse);

      expect(errors[0]).toBeDefined();
      expect(errors[0]).toEqual(mockErrorResponse);
      expect(request.request.method).toEqual('GET');
    });
  });
});
