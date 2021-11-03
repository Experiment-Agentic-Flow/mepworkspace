import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';

import { PricingServerlessService } from './pricing-serverless.service';
import { DistributorPricingDataAccessConfig } from '../config/distributor-pricing-data-access.config';
import { PricingItem } from '@hcworkspace/shared/content/distributor/pricing/model';

describe('PricingServerlessService', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [PricingServerlessService, { provide: DistributorPricingDataAccessConfig, useFactory: () => ({}) }],
    });
  });

  it('should create', () => {
    const subject = TestBed.inject(PricingServerlessService);
    expect(subject).toBeDefined();
  });

  describe('publishItemsForDistributorPricing', () => {
    it('should make a request to the Building Data API for items based on the provided search filter', () => {
      const config = TestBed.inject(DistributorPricingDataAccessConfig);
      config.publishItemsDistributorPricingURI = 'https://distributorPricing/publishItemsForDistributorPricing';

      const httpTestingController = TestBed.inject(HttpTestingController);

      const subject = TestBed.inject(PricingServerlessService);

      // Act
      let result: boolean;
      subject
        .publishItemsForDistributorPricing(<PricingItem[]>[
          {
            itemId: 'ItemId',
            itemDescription: 'ItemDescription',
            applicationId: 'ApplicationId',
            aggregateId: 'ParentId',
            priceLaborUnit: '1',
            quantity: 1,
            size: 'Size',
          },
        ])
        .subscribe((response) => (result = response));

      // Assert
      const mockRequest = httpTestingController.expectOne({
        method: 'POST',
        url: 'https://distributorPricing/publishItemsForDistributorPricing',
      });
      mockRequest.flush({});

      expect(mockRequest.request.body).toEqual(<PricingItem[]>[
        {
          itemId: 'ItemId',
          itemDescription: 'ItemDescription',
          applicationId: 'ApplicationId',
          aggregateId: 'ParentId',
          priceLaborUnit: '1',
          quantity: 1,
          size: 'Size',
        },
      ]);
      expect(result).toEqual(<any>{});
    });
  });
});
