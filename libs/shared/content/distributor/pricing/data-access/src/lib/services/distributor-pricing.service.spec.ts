import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';

import { DistributorPricingService } from './distributor-pricing.service';
import { DistributorPricingDataAccessConfig } from '../config/distributor-pricing-data-access.config';
import {
  PricingItem,
  PublishItemsForDistributorPricingResponse,
} from '@hcworkspace/shared/content/distributor/pricing/model';
import { Distributor } from '@hcworkspace/shared/content/distributor/management/model';

describe('PricingServerlessService', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [DistributorPricingService, { provide: DistributorPricingDataAccessConfig, useFactory: () => ({}) }],
    });
  });

  it('should create', () => {
    const subject = TestBed.inject(DistributorPricingService);
    expect(subject).toBeDefined();
  });

  describe('publishItemsForDistributorPricing', () => {
    it('should make a request to the Building Data API for items based on the provided search filter', () => {
      const config = TestBed.inject(DistributorPricingDataAccessConfig);
      config.distributorPricingURI = 'https://distributorPricing';

      const httpTestingController = TestBed.inject(HttpTestingController);

      const subject = TestBed.inject(DistributorPricingService);

      // Act
      let result: PublishItemsForDistributorPricingResponse;
      subject
        .publishItemsForDistributorPricing('hcui', 'estimate-id-1', <PricingItem[]>[
          {
            itemId: 'ItemId',
            itemDescription: 'ItemDescription',
            priceLaborUnit: '1',
            quantity: 1,
            size: 'Size',
          },
        ])
        .subscribe((response) => (result = response));

      // Assert
      const mockRequest = httpTestingController.expectOne({
        method: 'POST',
        url: 'https://distributorPricing/publishitems',
      });
      mockRequest.flush({ correlationId: '1' });

      expect(mockRequest.request.body).toEqual({
        applicationId: 'hcui',
        aggregateId: 'estimate-id-1',
        pricingItems: <PricingItem[]>[
          {
            itemId: 'ItemId',
            itemDescription: 'ItemDescription',
            priceLaborUnit: '1',
            quantity: 1,
            size: 'Size',
          },
        ],
      });
      expect(result).toEqual({ correlationId: '1' });
    });
  });

  fdescribe('submitPriceSearchRequest', () => {
    it('should send the distributors to the server to make a price search request', () => {
      const config = TestBed.inject(DistributorPricingDataAccessConfig);
      config.distributorPricingURI = 'https://distributorPricing';

      const httpTestingController = TestBed.inject(HttpTestingController);

      const subject = TestBed.inject(DistributorPricingService);

      // Act
      let result: boolean;
      subject
        .submitPriceSearchRequest('1', <any[]>[
          {
            id: '1',
          },
        ])
        .subscribe((response) => (result = response));

      // Assert
      const mockRequest = httpTestingController.expectOne({
        method: 'POST',
        url: 'https://distributorPricing/publishDistributors',
      });
      mockRequest.flush({
        correlationId: '1',
        distributors: [
          {
            id: '1',
          },
        ],
      });

      expect(mockRequest.request.body).toEqual({
        correlationId: '1',
        distributors: [{
          id: 1,
        }],
      });
      expect(result).toEqual(true);
    });
  });
});
