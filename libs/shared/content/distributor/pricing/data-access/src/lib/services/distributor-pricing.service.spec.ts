import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import * as AspNetData from 'devextreme-aspnet-data-nojquery';
import { DistributorPricingService } from './distributor-pricing.service';
import { PRICING_MANAGER_BASE_URI } from '@hcworkspace/shared/content/distributor/pricing/tokens';
import {
  AcceptDistributorPriceRequest,
  PricingItem,
  PublishItemsForDistributorPricingResponse,
  SelectedPriceItemsCountDetails,
} from '@hcworkspace/shared/content/distributor/pricing/model';
import { MockService } from 'ng-mocks';
import CustomStore from 'devextreme/data/custom_store';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';

describe('DistributorPricingService', () => {
  const getStore = (options: any) => {
    const store = new CustomStore(options);
    const promise = new Promise<any>((resolve) => resolve([{ id: 123, itemDescription: 'itemDescription' }]));

    store.load = (): any => {
      return promise;
    };

    return store;
  };
  const options: AspNetData.Options = {
    key: 'id',
    onBeforeSend: (method: any, options: any) => {},
    loadUrl: `priceResultsURI`,
    errorHandler: (error) => {},
  };
  beforeEach(() => {
    jest.clearAllMocks();
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [
        DistributorPricingService,
        { provide: PRICING_MANAGER_BASE_URI, useFactory: () => 'https://distributorPricing' },
        {
          provide: MepToastService,
          useFactory: () =>
            MockService(MepToastService, {
              error() {},
            }),
        },
      ],
    });
  });

  it('should create', () => {
    const subject = TestBed.inject(DistributorPricingService);
    expect(subject).toBeDefined();
  });

  describe('publishItemsForDistributorPricing', () => {
    it('should publish items for distributor pricing', () => {
      const distributorPricingURI = TestBed.inject(PRICING_MANAGER_BASE_URI);

      const httpTestingController = TestBed.inject(HttpTestingController);

      const subject = TestBed.inject(DistributorPricingService);

      // Act
      let result: PublishItemsForDistributorPricingResponse;
      subject
        .publishItemsForDistributorPricing('mep', 'estimate-id-1', <PricingItem[]>[
          {
            identifier: 'ItemId',
            itemDescription: 'ItemDescription',
            uom: 1,
            quantity: 1,
            size: 'Size',
          },
        ])
        .subscribe((response) => (result = response));

      // Assert
      const mockRequest = httpTestingController.expectOne({
        method: 'POST',
        url: `${distributorPricingURI}/v1/distributorpricing/publishItems`,
      });
      mockRequest.flush({ pricingRequestId: '1' });

      expect(mockRequest.request.body).toEqual({
        applicationId: 'mep',
        aggregateId: 'estimate-id-1',
        pricingItems: <PricingItem[]>[
          {
            identifier: 'ItemId',
            itemDescription: 'ItemDescription',
            uom: 1,
            quantity: 1,
            size: 'Size',
          },
        ],
      });
      expect(result).toEqual({ pricingRequestId: '1' });
    });
  });

  describe('publishDistributors', () => {
    it('should publish distributors for getting prices on selected items', () => {
      const distributorPricingURI = TestBed.inject(PRICING_MANAGER_BASE_URI);

      const httpTestingController = TestBed.inject(HttpTestingController);

      const subject = TestBed.inject(DistributorPricingService);

      // Act
      let result: boolean;
      subject
        .publishDistributors('1', <any[]>[
          {
            id: '1',
          },
        ])
        .subscribe((response) => (result = response));

      // Assert
      const mockRequest = httpTestingController.expectOne({
        method: 'POST',
        url: `${distributorPricingURI}/v1/distributorpricing/publishDistributors`,
      });
      mockRequest.flush({});

      expect(mockRequest.request.body).toEqual({
        pricingRequestId: '1',
        distributors: [
          {
            id: '1',
          },
        ],
        includeAlternates: false,
      });
      expect(result).toEqual(<any>{});
    });
  });

  describe('notifyDistributorPricingStatus', () => {
    it('should notify the status of distributor pricing', () => {
      const distributorPricingURI = TestBed.inject(PRICING_MANAGER_BASE_URI);

      const httpTestingController = TestBed.inject(HttpTestingController);

      const subject = TestBed.inject(DistributorPricingService);

      // Act
      subject.notifyDistributorPricingStatus('1').subscribe();

      // Assert
      const mockRequest = httpTestingController.expectOne({
        method: 'POST',
        url: `${distributorPricingURI}/v1/distributorpricing/notifyStatus/1`,
      });
      mockRequest.flush({});

      expect(mockRequest.request.url).toEqual(`${distributorPricingURI}/v1/distributorpricing/notifyStatus/1`);
    });
  });

  describe('getPricingResultsDataSource', () => {
    it('should validate that an authorization token has been specified', () => {
      const distributorPricingService = TestBed.inject(DistributorPricingService);

      jest.spyOn(AspNetData, 'createStore').mockReturnValue(getStore(options));

      expect(() =>
        distributorPricingService.getPricingResultsDataSource({
          pricingRequestId: 'pricingRequest-Id',
          authorizationToken: '',
        })
      ).toThrow();
    });

    it('should validate that a correlation id has been specified', () => {
      const distributorPricingService = TestBed.inject(DistributorPricingService);

      jest.spyOn(AspNetData, 'createStore').mockReturnValue(getStore(options));

      expect(() =>
        distributorPricingService.getPricingResultsDataSource({ pricingRequestId: '', authorizationToken: 'token' })
      ).toThrow();
    });

    it('should setup datasource and load data for the distributor pricing results', async () => {
      const distributorPricingService = TestBed.inject(DistributorPricingService);
      const mockData = [{ id: 123, itemDescription: 'itemDescription' }];

      jest.spyOn(AspNetData, 'createStore').mockReturnValue(
        new CustomStore({
          key: 'id',
          load: () => Promise.resolve(mockData),
          byKey: jest.fn(),
          insert: jest.fn(),
          update: jest.fn(),
          remove: jest.fn(),
        })
      );

      const dataSource: any = distributorPricingService.getPricingResultsDataSource({
        pricingRequestId: 'pricingRequest-id',
        authorizationToken: 'token',
      });

      expect(dataSource.key()).toEqual('id');
      const result = await dataSource.load();
      expect(result[0].id).toEqual(123);
    });

    it('should amend token on header before making request', () => {
      const distributorPricingService = TestBed.inject(DistributorPricingService);

      const createStoreSpy = jest.spyOn(AspNetData, 'createStore').mockReturnValue(getStore(options));

      distributorPricingService.getPricingResultsDataSource({
        pricingRequestId: 'pricingRequest-id',
        authorizationToken: 'token',
      });
      const beforeSendOptions = { headers: <any>{} };
      createStoreSpy.mock.calls[0][0].onBeforeSend(undefined, beforeSendOptions);

      expect(beforeSendOptions.headers.Authorization).toEqual('Bearer token');
    });
  });

  it('should handle all request error', () => {
    const distributorPricingService = TestBed.inject(DistributorPricingService);
    const mepToastService = TestBed.inject(MepToastService);

    const createStoreSpy = jest.spyOn(AspNetData, 'createStore').mockReturnValue(getStore(options));
    jest.spyOn(mepToastService, 'error');

    distributorPricingService.getPricingResultsDataSource({
      pricingRequestId: 'pricingRequest-id',
      authorizationToken: 'token',
    });
    createStoreSpy.mock.calls[0][0].errorHandler(<any>{
      message: 'error',
    });

    expect(mepToastService.error).toHaveBeenCalledWith('Something went wrong. Please try again later.');
  });

  describe('acceptDistributorPrice', () => {
    [true, false].forEach((isAlternate) => {
      it('should select distributor price', () => {
        const distributorPricingURI = TestBed.inject(PRICING_MANAGER_BASE_URI);

        const httpTestingController = TestBed.inject(HttpTestingController);

        const subject = TestBed.inject(DistributorPricingService);

        const acceptDistributorPriceRequest = {
          id: '12345',
          distributorId: '6789',
          isAlternate: isAlternate,
        } as AcceptDistributorPriceRequest;

        // Act
        let result: boolean;
        subject.acceptDistributorPrice(acceptDistributorPriceRequest).subscribe((response) => (result = response));

        // Assert
        const mockRequest = httpTestingController.expectOne({
          method: 'POST',
          url: `${distributorPricingURI}/v1/distributorpricing/AcceptDistributorPrice`,
        });
        mockRequest.flush({});

        expect(mockRequest.request.body).toEqual({
          id: '12345',
          distributorId: '6789',
          isAlternate: isAlternate,
        });
        expect(result).toEqual(<any>{});
      });
    });
  });

  describe('clearAcceptedDistributorPrice', () => {
    [true, false].forEach((isAlternate) => {
      it('should clear selected distributor price', () => {
        const distributorPricingURI = TestBed.inject(PRICING_MANAGER_BASE_URI);

        const httpTestingController = TestBed.inject(HttpTestingController);

        const subject = TestBed.inject(DistributorPricingService);

        // Act
        let result: boolean;
        subject.clearAcceptedDistributorPrice('12345', isAlternate).subscribe((response) => (result = response));

        // Assert
        const mockRequest = httpTestingController.expectOne({
          method: 'POST',
          url: `${distributorPricingURI}/v1/distributorpricing/ClearAcceptedDistributorPrice`,
        });
        mockRequest.flush({});

        expect(mockRequest.request.body).toEqual({
          id: '12345',
          isAlternate: isAlternate,
        });
        expect(result).toEqual(<any>{});
      });
    });
  });

  describe('applyPricingSelections', () => {
    it('should apply distributor price', () => {
      const distributorPricingURI = TestBed.inject(PRICING_MANAGER_BASE_URI);

      const httpTestingController = TestBed.inject(HttpTestingController);

      const subject = TestBed.inject(DistributorPricingService);

      // Act
      let result: boolean;
      subject.applyPricingSelections('12345').subscribe((response) => (result = response));

      // Assert
      const mockRequest = httpTestingController.expectOne({
        method: 'POST',
        url: `${distributorPricingURI}/v1/distributorpricing/ApplySelections`,
      });
      mockRequest.flush({});

      expect(mockRequest.request.body).toEqual({
        pricingRequestId: '12345',
      });
      expect(result).toEqual(<any>{});
    });
  });

  describe('selectLowestPrice', () => {
    it('should select lowest distributor price for each pricing item', () => {
      const distributorPricingURI = TestBed.inject(PRICING_MANAGER_BASE_URI);

      const httpTestingController = TestBed.inject(HttpTestingController);

      const subject = TestBed.inject(DistributorPricingService);

      // Act
      let result: number;
      subject.selectLowestPrice('12345').subscribe((response) => (result = response));

      // Assert
      const mockRequest = httpTestingController.expectOne({
        method: 'POST',
        url: `${distributorPricingURI}/v1/distributorpricing/SelectLowestPrice`,
      });
      mockRequest.flush({});

      expect(mockRequest.request.body).toEqual({
        pricingRequestId: '12345',
      });
      expect(result).toEqual(<any>{});
    });
  });

  describe('getSelectedPriceItemsCount', () => {
    it('should return selected price items count details', () => {
      const distributorPricingURI = TestBed.inject(PRICING_MANAGER_BASE_URI);

      const httpTestingController = TestBed.inject(HttpTestingController);

      const subject = TestBed.inject(DistributorPricingService);

      // Act
      let result: SelectedPriceItemsCountDetails;
      subject.getSelectedPriceItemsCount('12345').subscribe((response) => (result = response));

      // Assert
      const mockRequest = httpTestingController.expectOne({
        method: 'GET',
        url: `${distributorPricingURI}/v1/distributorpricing/GetSelectedPriceItemsCount/12345`,
      });
      mockRequest.flush(<SelectedPriceItemsCountDetails>{ availablePriceItemsCount: 3, selectedPriceItemsCount: 1 });

      expect(mockRequest.request.url).toEqual(
        `${distributorPricingURI}/v1/distributorpricing/GetSelectedPriceItemsCount/12345`
      );
      expect(result).toEqual(<SelectedPriceItemsCountDetails>{
        availablePriceItemsCount: 3,
        selectedPriceItemsCount: 1,
      });
    });
  });
});
