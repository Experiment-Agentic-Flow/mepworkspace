import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import * as AspNetData from 'devextreme-aspnet-data-nojquery';
import { DistributorPricingService } from './distributor-pricing.service';
import { DistributorPricingDataAccessConfig } from '../config/distributor-pricing-data-access.config';
import {
  AcceptDistributorPriceRequest,
  PricingItem,
  PublishItemsForDistributorPricingResponse,
  SelectedPriceItemsCountDetails,
} from '@hcworkspace/shared/content/distributor/pricing/model';
import { LogsFacade } from '@hcworkspace/shared/legacy/logger';
import { MockService } from 'ng-mocks';
import CustomStore from 'devextreme/data/custom_store';
import * as $ from 'jquery';

describe('DistributorPricingService', () => {
  const getStore = (options: any) => {
    const store = new CustomStore(options);
    const deferred = $.Deferred();
    const _ = new Promise<any>((resolve, _) => resolve([{ id: 123, itemDescription: 'itemDescription' }])).then(
      (value) => deferred.resolve(value)
    );
    store.load = (): any => {
      return deferred.promise();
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
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [
        DistributorPricingService,
        { provide: DistributorPricingDataAccessConfig, useFactory: () => ({}) },
        {
          provide: LogsFacade,
          useFactory: () =>
            MockService(LogsFacade, {
              saveLog() {},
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
      const config = TestBed.inject(DistributorPricingDataAccessConfig);
      config.distributorPricingURI = 'https://distributorPricing';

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
        url: 'https://distributorPricing/publishItems',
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
      const config = TestBed.inject(DistributorPricingDataAccessConfig);
      config.distributorPricingURI = 'https://distributorPricing';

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
        url: 'https://distributorPricing/publishDistributors',
      });
      mockRequest.flush({});

      expect(mockRequest.request.body).toEqual({
        pricingRequestId: '1',
        distributors: [
          {
            id: '1',
          },
        ],
        acceptMockAlternates: false,
      });
      expect(result).toEqual(<any>{});
    });
  });

  describe('notifyDistributorPricingStatus', () => {
    it('should notify the status of distributor pricing', () => {
      const config = TestBed.inject(DistributorPricingDataAccessConfig);
      config.distributorPricingURI = 'https://distributorPricing';

      const httpTestingController = TestBed.inject(HttpTestingController);

      const subject = TestBed.inject(DistributorPricingService);

      // Act
      subject.notifyDistributorPricingStatus('1').subscribe();

      // Assert
      const mockRequest = httpTestingController.expectOne({
        method: 'POST',
        url: 'https://distributorPricing/notifyStatus/1',
      });
      mockRequest.flush({});

      expect(mockRequest.request.url).toEqual('https://distributorPricing/notifyStatus/1');
    });
  });

  describe('getPricingResultsDataSource', () => {
    it('should validate that an authorization token has been specified', () => {
      const distributorPricingService = TestBed.inject(DistributorPricingService);

      spyOn(AspNetData, 'createStore').and.returnValue(getStore(options));

      expect(() =>
        distributorPricingService.getPricingResultsDataSource({
          pricingRequestId: 'pricingRequest-Id',
          authorizationToken: '',
        })
      ).toThrow();
    });

    it('should validate that a correlation id has been specified', () => {
      const distributorPricingService = TestBed.inject(DistributorPricingService);

      spyOn(AspNetData, 'createStore').and.returnValue(getStore(options));

      expect(() =>
        distributorPricingService.getPricingResultsDataSource({ pricingRequestId: '', authorizationToken: 'token' })
      ).toThrow();
    });

    it('should setup datasource and load data for the distributor pricing results', () => {
      const distributorPricingService = TestBed.inject(DistributorPricingService);

      spyOn(AspNetData, 'createStore').and.returnValue(getStore(options));

      const dataSource: any = distributorPricingService.getPricingResultsDataSource({
        pricingRequestId: 'pricingRequest-id',
        authorizationToken: 'token',
      });

      expect(dataSource.key()).toEqual('id');
      dataSource.load().done((result) => expect(result[0].id).toEqual(123));
    });

    it('should amend token on header before making request', () => {
      const config: DistributorPricingDataAccessConfig = TestBed.inject(DistributorPricingDataAccessConfig);
      config.distributorPricingURI = 'http://content-pricingManager-service';

      const distributorPricingService = TestBed.inject(DistributorPricingService);

      const createStoreSpy = spyOn(AspNetData, 'createStore').and.returnValue(getStore(options));

      distributorPricingService.getPricingResultsDataSource({
        pricingRequestId: 'pricingRequest-id',
        authorizationToken: 'token',
      });
      const beforeSendOptions = { headers: <any>{} };
      createStoreSpy.calls.first().args[0].onBeforeSend(undefined, beforeSendOptions);

      expect(beforeSendOptions.headers.Authorization).toEqual('Bearer token');
    });

    it('should handle all request error', () => {
      const distributorPricingService = TestBed.inject(DistributorPricingService);
      const logsFacade = TestBed.inject(LogsFacade);

      const createStoreSpy = spyOn(AspNetData, 'createStore').and.returnValue(getStore(options));
      spyOn(logsFacade, 'saveLog');

      distributorPricingService.getPricingResultsDataSource({
        pricingRequestId: 'pricingRequest-id',
        authorizationToken: 'token',
      });
      createStoreSpy.calls.first().args[0].errorHandler(<any>{ message: 'error' });

      expect(logsFacade.saveLog).toHaveBeenCalledWith('There was an issue with the request: error', 'error');
    });
  });

  describe('acceptDistributorPrice', () => {
    [true, false].forEach((isAlternate) => {
      it('should select distributor price', () => {
        const config = TestBed.inject(DistributorPricingDataAccessConfig);
        config.distributorPricingURI = 'https://distributorPricing';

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
          url: 'https://distributorPricing/AcceptDistributorPrice',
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
        const config = TestBed.inject(DistributorPricingDataAccessConfig);
        config.distributorPricingURI = 'https://distributorPricing';

        const httpTestingController = TestBed.inject(HttpTestingController);

        const subject = TestBed.inject(DistributorPricingService);

        // Act
        let result: boolean;
        subject.clearAcceptedDistributorPrice('12345', isAlternate).subscribe((response) => (result = response));

        // Assert
        const mockRequest = httpTestingController.expectOne({
          method: 'POST',
          url: 'https://distributorPricing/ClearAcceptedDistributorPrice',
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
      const config = TestBed.inject(DistributorPricingDataAccessConfig);
      config.distributorPricingURI = 'https://distributorPricing';

      const httpTestingController = TestBed.inject(HttpTestingController);

      const subject = TestBed.inject(DistributorPricingService);

      // Act
      let result: boolean;
      subject.applyPricingSelections('12345').subscribe((response) => (result = response));

      // Assert
      const mockRequest = httpTestingController.expectOne({
        method: 'POST',
        url: 'https://distributorPricing/ApplySelections',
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
      const config = TestBed.inject(DistributorPricingDataAccessConfig);
      config.distributorPricingURI = 'https://distributorPricing';

      const httpTestingController = TestBed.inject(HttpTestingController);

      const subject = TestBed.inject(DistributorPricingService);

      // Act
      let result: number;
      subject.selectLowestPrice('12345').subscribe((response) => (result = response));

      // Assert
      const mockRequest = httpTestingController.expectOne({
        method: 'POST',
        url: 'https://distributorPricing/SelectLowestPrice',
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
      const config = TestBed.inject(DistributorPricingDataAccessConfig);
      config.distributorPricingURI = 'https://distributorPricing';

      const httpTestingController = TestBed.inject(HttpTestingController);

      const subject = TestBed.inject(DistributorPricingService);

      // Act
      let result: SelectedPriceItemsCountDetails;
      subject.getSelectedPriceItemsCount('12345').subscribe((response) => (result = response));

      // Assert
      const mockRequest = httpTestingController.expectOne({
        method: 'GET',
        url: 'https://distributorPricing/GetSelectedPriceItemsCount/12345',
      });
      mockRequest.flush(<SelectedPriceItemsCountDetails>{ availablePriceItemsCount: 3, selectedPriceItemsCount: 1 });

      expect(mockRequest.request.url).toEqual('https://distributorPricing/GetSelectedPriceItemsCount/12345');
      expect(result).toEqual(<SelectedPriceItemsCountDetails>{
        availablePriceItemsCount: 3,
        selectedPriceItemsCount: 1,
      });
    });
  });
});
