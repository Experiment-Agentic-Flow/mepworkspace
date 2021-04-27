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
  describe('calculateTotalLabor', () => {
    it('should make an API request to calculate total labor', () => {
      const config: EstimateTakeoffConfig = TestBed.inject(EstimateTakeoffConfig);
      config.estimateLineItemURI = 'http://estimatelineitem.service';

      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
      const subject: PriceAndLaborService = TestBed.inject(PriceAndLaborService);

      subject.calculateTotalLabor(3, 4, 5).subscribe();

      const request = httpTestingController.expectOne(
        'http://estimatelineitem.service/estimatelineitem/totalpricelabor?labor=3&quantity=4&priceLaborUnit=5&price=1&discountMultiplier=1'
      );
      expect(request.request.method).toEqual('GET');
    });
  });

  describe('calculateTotalPrice', () => {
    it('should make an API request to calculate total price', () => {
      const config: EstimateTakeoffConfig = TestBed.inject(EstimateTakeoffConfig);
      config.estimateLineItemURI = 'http://estimatelineitem.service';

      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
      const subject: PriceAndLaborService = TestBed.inject(PriceAndLaborService);

      subject.calculateTotalPrice(2, 3, 4).subscribe();

      const request = httpTestingController.expectOne(
        'http://estimatelineitem.service/estimatelineitem/totalpricelabor?price=2&quantity=3&priceLaborUnit=4&labor=1&discountMultiplier=1'
      );
      expect(request.request.method).toEqual('GET');
    });
  });
});
