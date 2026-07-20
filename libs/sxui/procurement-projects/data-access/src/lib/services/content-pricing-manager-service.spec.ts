import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { PRICING_MANAGER_BASE_URI } from '@hcworkspace/shared/content/distributor/pricing/tokens';
import { ContentPricingManagerService } from './content-pricing-manager-service';
import { RefreshItemPriceView, RefreshItemPricesRequest } from '@hcworkspace/sxui/procurement-projects/model';

describe('ContentPricingManagerService', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [
        ContentPricingManagerService,
        { provide: PRICING_MANAGER_BASE_URI, useFactory: () => 'http://contentpricingmanager/' },
      ],
    });
  });

  it('should be created', () => {
    const contentPricingManagerService = TestBed.inject(ContentPricingManagerService);
    expect(contentPricingManagerService).toBeTruthy();
  });

  describe('refreshPrices', () => {
    it('should POST refreshPrices', () => {
      const contentPricingManagerURI = TestBed.inject(PRICING_MANAGER_BASE_URI);

      const httpTestingController = TestBed.inject(HttpTestingController);
      const subject = TestBed.inject(ContentPricingManagerService);
      const results = [];

      const mockRefreshItemPriceView: RefreshItemPriceView = {
        componentId: 'mockComponentId',
        source: 'mockSource',
        identifier: 'mockIdentifier',
        itemDescription: 'mockItemDescription',
        size: 'mockSize',
        quantity: 1,
        uom: 1,
        distributorId: 'mockDistributorId',
        distributorName: 'mockDistributorName',
      };

      const mockRefreshItemPricesRequest: RefreshItemPricesRequest = {
        aggregateId: 'mockAggregateId',
        applicationId: 'SupplierXchange',
        items: [mockRefreshItemPriceView],
      };

      subject.refreshPrices(mockRefreshItemPricesRequest).subscribe((result) => results.push(result));

      const request = httpTestingController.expectOne(
        `${contentPricingManagerURI}/v2/DistributorPricing/RefreshItemPrices`
      );
      request.flush(1);

      expect(results[0]).toBeTruthy();
      expect(request.request.method).toEqual('POST');
      expect(request.request.url).toEqual(`${contentPricingManagerURI}/v2/DistributorPricing/RefreshItemPrices`);
      expect(request.request.body).toEqual(mockRefreshItemPricesRequest);
    });
  });
});
