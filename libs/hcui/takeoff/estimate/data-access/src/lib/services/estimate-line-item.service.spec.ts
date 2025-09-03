import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { CalculationBaseType, Catalog, ItemMeasureType } from '@hcworkspace/data-models/estimate-models';
import { AssemblyPriceLabor } from '@hcworkspace/hcui/takeoff/assemblies/model';
import { ESTIMATE_LINE_ITEM_BASE_URI } from '@hcworkspace/hcui/takeoff/tokens';
import { WbsUpdate, WbsUpdateAction } from '@hcworkspace/hcui/wbs/model';
import { AuthenticateApi } from '@hcworkspace/shared-platform-mep-authenticate-api';
import { ToastService } from '@hcworkspace/shared/legacy/utils-common';
import { EstimateLineItem, Origin } from '@hcworkspace/takeoff/estimate/model';
import { TranslocoService, TranslocoTestingModule } from '@jsverse/transloco';
import { provideMockStore } from '@ngrx/store/testing';
import * as AspNetData from 'devextreme-aspnet-data-nojquery';
import CustomStore from 'devextreme/data/custom_store';
import { MockService } from 'ng-mocks';
import { of } from 'rxjs';
import { EstimateTakeoffFacade } from '../+state/estimate-takeoff.facade';
import { FilterOptions } from '../models/filter-options';
import { RequestOptions } from '../models/request-options';
import { AssemblyCalculationService } from './assembly-calculation.service';
import { AuditTrailLoadService } from './audit-trail-load.service';
import { EstimateLineItemService } from './estimate-line-item.service';
import { EstimateItemUpdateNotificationsService } from '@hcworkspace/hcui/takeoff/core/data-access';
import { spyOnAllFunctions } from '@hcworkspace/shared/testing/utilities/test-helper';

describe('EstimateLineItemService', () => {
  const accessTokenValue = 'accessToken';
  let authenticateApi: AuthenticateApi;
  let estimateItemUpdateNotificationsService: EstimateItemUpdateNotificationsService;
  beforeEach(() => {
    const estimateTakeoffFacadeStub = MockService(EstimateTakeoffFacade);

    authenticateApi = MockService(AuthenticateApi, {
      accessToken$: of(accessTokenValue),
    });

    const auditTrailLoadServiceStub: AuditTrailLoadService = <any>{
      getLoadFunction() {},
    };

    estimateItemUpdateNotificationsService = MockService(EstimateItemUpdateNotificationsService);
    spyOnAllFunctions(estimateItemUpdateNotificationsService);

    TestBed.configureTestingModule({
      imports: [
        HttpClientTestingModule,
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
      ],
      providers: [
        EstimateLineItemService,
        { provide: ESTIMATE_LINE_ITEM_BASE_URI, useFactory: () => 'http://estimatelineitem.service' },
        { provide: EstimateTakeoffFacade, useFactory: () => estimateTakeoffFacadeStub },
        { provide: AuditTrailLoadService, useFactory: () => auditTrailLoadServiceStub },
        { provide: ToastService, useFactory: () => MockService(ToastService) },
        { provide: AssemblyCalculationService, useFactory: () => MockService(AssemblyCalculationService) },
        provideMockStore(),
        { provide: AuthenticateApi, useValue: authenticateApi },
        {
          provide: EstimateItemUpdateNotificationsService,
          useValue: estimateItemUpdateNotificationsService,
        },
      ],
    });

    jest.clearAllMocks();
  });

  it('should be created', () => {
    const service: EstimateLineItemService = TestBed.inject(EstimateLineItemService);
    expect(service).toBeTruthy();
  });

  it('should validate that an estimate id has been specified', () => {
    const estimateLineItemSummaryService = TestBed.inject(EstimateLineItemService);
    const getStore = (options: any) => {
      const store = new CustomStore(options);
      store.load = (): any => {
        return Promise.resolve([{ id: 123, itemName: 'widget' }]);
      };
      return store;
    };
    const options: AspNetData.Options = {
      key: 'id',
      onBeforeSend: (method: any, options: any) => {},
      loadUrl: `summaryURI`,
      errorHandler: (error) => {},
    };

    jest.spyOn(AspNetData, 'createStore').mockReturnValue(getStore(options));
    const requestOptions: RequestOptions = {
      filterOptions: <FilterOptions>{
        catalog: 'Custom',
        estimateId: '',
      },
    };
    expect(() => estimateLineItemSummaryService.getDataSourceConfiguration(null, requestOptions)).toThrow();
  });

  it('getDataSourceConfiguration should check the value of the data source', () => {
    const auditTrailLoadService = TestBed.inject(AuditTrailLoadService);

    jest.spyOn(auditTrailLoadService, 'getLoadFunction').mockReturnValue(() => {
      return Promise.resolve([{ id: 123, itemName: 'widget' }]);
    });

    const requestOptions: RequestOptions = {
      filterOptions: <FilterOptions>{
        catalog: 'Custom',
        estimateId: 'testEstimateId',
      },
    };

    const service: EstimateLineItemService = TestBed.inject(EstimateLineItemService);
    const result: any = service.getDataSourceConfiguration(null, requestOptions);

    expect(result).toBeDefined();
    expect(result.key()).toEqual('id');
  });

  it('should append token on header before making request', () => {
    const getStore = (options: any) => {
      const store = new CustomStore(options);
      store.load = (): any => {
        return Promise.resolve([{ id: 123, itemName: 'widget' }]);
      };
      return store;
    };

    const options: AspNetData.Options = {
      key: 'id',
      onBeforeSend: (method: any, options: any) => {},
      loadUrl: `estimateLineItemUri`,
      errorHandler: (error) => {},
    };

    const estimateLineItemService = TestBed.inject(EstimateLineItemService);

    const createStoreSpy = jest.spyOn(AspNetData, 'createStore').mockReturnValue(getStore(options));
    const requestOptions: RequestOptions = {
      filterOptions: <FilterOptions>{
        catalog: 'Custom',
        estimateId: '123',
      },
    };
    estimateLineItemService.getDataSourceConfiguration(null, requestOptions);
    const beforeSendOptions = { headers: <any>{} };
    createStoreSpy.mock.calls[0][0].onBeforeSend(undefined, beforeSendOptions);

    expect(beforeSendOptions.headers.Authorization).toEqual(`Bearer ${accessTokenValue}`);
  });

  it('should append estimateId on options data before making update request', () => {
    const getStore = (options: any) => {
      const store = new CustomStore(options);
      store.load = (): any => {
        return Promise.resolve([{ id: 123, itemName: 'widget' }]);
      };
      return store;
    };

    const options: AspNetData.Options = {
      key: 'id',
      onBeforeSend: (method: any, options: any) => {},
      loadUrl: `estimateLineItemUri`,
      errorHandler: (error) => {},
    };

    const estimateLineItemService = TestBed.inject(EstimateLineItemService);

    const createStoreSpy = jest.spyOn(AspNetData, 'createStore').mockReturnValue(getStore(options));
    const requestOptions: RequestOptions = {
      filterOptions: <FilterOptions>{
        catalog: 'Custom',
        estimateId: '123',
      },
    };
    estimateLineItemService.getDataSourceConfiguration(null, requestOptions);
    const beforeSendOptions = { headers: <any>{}, data: {} as any };
    createStoreSpy.mock.calls[0][0].onBeforeSend('update', beforeSendOptions);

    expect(beforeSendOptions.data.estimateId).toEqual('123');
  });

  it('should not append estimateId on options data when options data is null before making update request', () => {
    const getStore = (options: any) => {
      const store = new CustomStore(options);
      store.load = (): any => {
        return Promise.resolve([{ id: 123, itemName: 'widget' }]);
      };
      return store;
    };

    const options: AspNetData.Options = {
      key: 'id',
      onBeforeSend: (method: any, options: any) => {},
      loadUrl: `estimateLineItemUri`,
      errorHandler: (error) => {},
    };

    const estimateLineItemService = TestBed.inject(EstimateLineItemService);

    const createStoreSpy = jest.spyOn(AspNetData, 'createStore').mockReturnValue(getStore(options));
    const requestOptions: RequestOptions = {
      filterOptions: <FilterOptions>{
        catalog: 'Custom',
        estimateId: '123',
      },
    };
    estimateLineItemService.getDataSourceConfiguration(null, requestOptions);
    const beforeSendOptions = { headers: <any>{}, data: null } as any;
    createStoreSpy.mock.calls[0][0].onBeforeSend('update', beforeSendOptions);

    expect(beforeSendOptions.data).toBeNull();
  });

  it('should not append estimateId on options data when method is not update before making update request', () => {
    const getStore = (options: any) => {
      const store = new CustomStore(options);
      store.load = (): any => {
        return Promise.resolve([{ id: 123, itemName: 'widget' }]);
      };
      return store;
    };

    const options: AspNetData.Options = {
      key: 'id',
      onBeforeSend: (method: any, options: any) => {},
      loadUrl: `estimateLineItemUri`,
      errorHandler: (error) => {},
    };

    const estimateLineItemService = TestBed.inject(EstimateLineItemService);

    const createStoreSpy = jest.spyOn(AspNetData, 'createStore').mockReturnValue(getStore(options));
    const requestOptions: RequestOptions = {
      filterOptions: <FilterOptions>{
        catalog: 'Custom',
        estimateId: '123',
      },
    };
    estimateLineItemService.getDataSourceConfiguration(null, requestOptions);
    const beforeSendOptions = { headers: {}, data: {} } as any;
    createStoreSpy.mock.calls[0][0].onBeforeSend('load', beforeSendOptions);

    expect(beforeSendOptions.data).toEqual({});
  });

  it('createAssembly() should post the AssemblyLineItem', () => {
    const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
    const subject: EstimateLineItemService = TestBed.inject(EstimateLineItemService);

    const assembly: EstimateLineItem = <EstimateLineItem>{
      id: '55',
      isAssembly: true,
      assemblyCount: 1,
      assemblyLength: 10,
      children: [
        {
          discountMultiplier: 1,
          quantity: 2,
          unitPrice: 3,
          laborTotal: 5,
          measureType: ItemMeasureType.Count,
          assemblyLength: 0,
          assemblyCount: 1,
        },
        {
          discountMultiplier: 6,
          quantity: 7,
          unitPrice: 8,
          laborTotal: 10,
          measureType: ItemMeasureType.Length,
          assemblyLength: 10,
          assemblyCount: 0,
        },
      ],
    };
    subject.createAssembly(assembly).subscribe();

    const estimateLineItemURI = TestBed.inject(ESTIMATE_LINE_ITEM_BASE_URI);
    const request = httpTestingController.expectOne(`${estimateLineItemURI}/v2/assemblylineitem`);
    expect(request.request.method).toEqual('POST');
    expect(request.request.body).toEqual(assembly);
  });

  it('editAssembly() should post the AssemblyLineItem to the replace endpoint', () => {
    const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
    const subject: EstimateLineItemService = TestBed.inject(EstimateLineItemService);

    const assembly: EstimateLineItem = <EstimateLineItem>{
      id: '55',
      isAssembly: true,
      assemblyCount: 1,
      assemblyLength: 10,
      children: [
        {
          discountMultiplier: 1,
          quantity: 2,
          unitPrice: 3,
          laborTotal: 5,
          measureType: ItemMeasureType.Count,
          assemblyLength: 0,
          assemblyCount: 1,
        },
        {
          discountMultiplier: 6,
          quantity: 7,
          unitPrice: 8,
          laborTotal: 10,
          measureType: ItemMeasureType.Length,
          assemblyLength: 10,
          assemblyCount: 0,
        },
      ],
    };
    subject.editAssembly(assembly).subscribe();

    const estimateLineItemURI = TestBed.inject(ESTIMATE_LINE_ITEM_BASE_URI);
    const request = httpTestingController.expectOne(`${estimateLineItemURI}/v2/assemblylineitem/replace`);
    expect(request.request.method).toEqual('POST');
    expect(request.request.body).toEqual(assembly);
  });

  it('getDataSourceConfiguration should set the filter with estimateId and catalog', async () => {
    const auditTrailLoadService = TestBed.inject(AuditTrailLoadService);

    jest.spyOn(auditTrailLoadService, 'getLoadFunction').mockReturnValue(() => {
      return Promise.resolve([{ id: 123, itemName: 'widget' }]);
    });

    const requestOptions: RequestOptions = {
      filterOptions: <FilterOptions>{
        catalog: 'Custom',
        estimateId: 'testEstimateId',
      },
    };

    const expectedFilterOptions = [
      ['estimateId', '=', requestOptions.filterOptions.estimateId],
      ['catalog', '=', requestOptions.filterOptions.catalog],
    ];

    const service: EstimateLineItemService = TestBed.inject(EstimateLineItemService);
    const result = service.getDataSourceConfiguration(null, requestOptions);

    expect(result).toBeDefined();
    expect(result.filter()).toEqual(expectedFilterOptions);
  });

  it('getDataSourceConfiguration should set the filter only with estimateId when catalog is undefined', () => {
    const auditTrailLoadService = TestBed.inject(AuditTrailLoadService);

    jest.spyOn(auditTrailLoadService, 'getLoadFunction').mockReturnValue(() => {
      return Promise.resolve([{ id: 123, itemName: 'widget' }]);
    });

    const requestOptions: RequestOptions = {
      filterOptions: <FilterOptions>{
        catalog: undefined,
        estimateId: 'testEstimateId',
      },
    };

    const expectedFilterOptions = [['estimateId', '=', requestOptions.filterOptions.estimateId]];

    const service: EstimateLineItemService = TestBed.inject(EstimateLineItemService);
    const result = service.getDataSourceConfiguration(null, requestOptions);

    expect(result).toBeDefined();
    expect(result.filter()).toEqual(expectedFilterOptions);
  });

  it('getDataSourceConfiguration should set DataSource when requestOptions is defined', () => {
    const auditTrailLoadService = TestBed.inject(AuditTrailLoadService);

    jest.spyOn(auditTrailLoadService, 'getLoadFunction').mockReturnValue(() => {
      return Promise.resolve([{ id: 123, itemName: 'test item' }]);
    });

    const requestOptions: RequestOptions = {
      filterOptions: <FilterOptions>{
        catalog: 'Custom',
        estimateId: '5558-9666',
      },
      distinctBy: 'ItemId',
    };

    const service: EstimateLineItemService = TestBed.inject(EstimateLineItemService);
    const result = service.getDataSourceConfiguration(null, requestOptions);

    expect(result).toBeDefined();
  });

  it('should create component line item', () => {
    const estimateLineItem: EstimateLineItem = {
      id: null,
      catalog: Catalog.Luckins,
      catalogNumber: '12345',
      discountMultiplier: 1,
      estimateId: '1',
      itemId: '1',
      itemDescription: 'Test description',
      itemType: 'itemType',
      labor: 0,
      laborTotal: 0,
      manufacturer: 'test manufacturer',
      material: ' ',
      netPrice: 0,
      origin: Origin.Manual,
      priceTotal: 0,
      priceQuantity: 1,
      laborQuantity: 1,
      sizeString: 'No Size',
      sizes: [],
      unitPrice: 123.89,
      quantity: 0,
      wbsMetadata: {},
      isAssembly: false,
      laborValues: {},
    };

    const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
    const subject: EstimateLineItemService = TestBed.inject(EstimateLineItemService);

    const results = [];
    subject.createComponentLineItem(estimateLineItem).subscribe((eli) => {
      results.push(eli);
    });

    const estimateLineItemURI = TestBed.inject(ESTIMATE_LINE_ITEM_BASE_URI);
    const request = httpTestingController.expectOne(
      `${estimateLineItemURI}/v2/estimatelineitem/createcomponentlineitem`
    );
    request.flush(estimateLineItem);

    expect(results.length).toEqual(1);
    expect(results[0]).toEqual(estimateLineItem);
    expect(request.request.method).toEqual('POST');
  });

  it('should delete the EstimateLineItems', () => {
    const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
    const subject: EstimateLineItemService = TestBed.inject(EstimateLineItemService);

    subject.deleteEstimateLineItems(['id1', 'id2']).subscribe();

    const estimateLineItemURI = TestBed.inject(ESTIMATE_LINE_ITEM_BASE_URI);
    const request = httpTestingController.expectOne(`${estimateLineItemURI}/v2/estimatelineitem/records`);
    expect(request.request.method).toEqual('DELETE');
  });

  it('should update the EstimateLineItem Quantities', () => {
    const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
    const subject: EstimateLineItemService = TestBed.inject(EstimateLineItemService);

    const requestData = {
      estimateLineItemId: '123456',
      count: 45.98,
      length: 12.34,
    };
    subject.updateLineItemQuantities(requestData.estimateLineItemId, requestData.count, requestData.length).subscribe();

    const estimateLineItemURI = TestBed.inject(ESTIMATE_LINE_ITEM_BASE_URI);
    const request = httpTestingController.expectOne(`${estimateLineItemURI}/v2/estimatelineitem/records`);
    expect(request.request.method).toEqual('PUT');
    expect(request.request.body.get('key')).toEqual(requestData.estimateLineItemId);
    expect(request.request.body.get('values')).toEqual(
      JSON.stringify({ count: requestData.count, length: requestData.length })
    );
  });

  it('should duplicate the EstimateLineItems', () => {
    const estimateLineItem: EstimateLineItem = {
      id: null,
      catalog: Catalog.Luckins,
      catalogNumber: '12345',
      discountMultiplier: 1,
      estimateId: '1',
      itemId: '1',
      itemDescription: 'Test description',
      itemType: 'itemType',
      labor: 0,
      laborTotal: 0,
      manufacturer: 'test manufacturer',
      material: ' ',
      netPrice: 0,
      origin: Origin.Manual,
      priceTotal: 0,
      priceQuantity: 1,
      laborQuantity: 1,
      sizeString: 'No Size',
      sizes: [],
      unitPrice: 123.89,
      quantity: 0,
      wbsMetadata: {},
      isAssembly: false,
      laborValues: {},
      workBreakdown1: 'workBreakdown1',
      workBreakdown2: 'workBreakdown2',
      workBreakdown3: 'workBreakdown3',
      workBreakdown4: 'workBreakdown4',
    };

    const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
    const subject: EstimateLineItemService = TestBed.inject(EstimateLineItemService);

    subject.duplicateEstimateLineItems('123', [estimateLineItem]).subscribe();

    const estimateLineItemURI = TestBed.inject(ESTIMATE_LINE_ITEM_BASE_URI);
    const request = httpTestingController.expectOne(`${estimateLineItemURI}/v2/estimatelineitem/records/duplicate`);
    expect(request.request.method).toEqual('POST');
    expect(request.request.body).toEqual({
      duplicateLineItems: [
        {
          id: estimateLineItem.id,
          drawingId: estimateLineItem.drawingId,
          wbsMetadata: estimateLineItem.wbsMetadata,
          workBreakdown1: estimateLineItem.workBreakdown1,
          workBreakdown2: estimateLineItem.workBreakdown2,
          workBreakdown3: estimateLineItem.workBreakdown3,
          workBreakdown4: estimateLineItem.workBreakdown4,
        },
      ],
      estimateId: '123',
    });
  });

  it('should update the EstimateLineItem when the scale is changed', () => {
    const mockDrawingId = 'mock-drawing-id';
    const mockScaleMultiplier = 10;

    const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
    const subject: EstimateLineItemService = TestBed.inject(EstimateLineItemService);

    subject.updateEstimateItemsOnScaleChange(mockDrawingId, mockScaleMultiplier).subscribe();

    const estimateLineItemURI = TestBed.inject(ESTIMATE_LINE_ITEM_BASE_URI);
    const request = httpTestingController.expectOne(
      `${estimateLineItemURI}/v2/estimatelineitem/change-scale/${mockDrawingId}`
    );
    expect(request.request.method).toEqual('POST');
    expect(request.request.body).toEqual(mockScaleMultiplier);
  });

  describe('calculateLengthCountAssemblyPriceLabor', () => {
    it('should make an API version 2.0 request to calculate price/labor information with the specified assembly line item details', () => {
      authenticateApi.accessToken$ = of(accessTokenValue);
      const assemblyCalculationService: AssemblyCalculationService = TestBed.inject(AssemblyCalculationService);
      const calculateTotalSpy = jest.spyOn(assemblyCalculationService, 'calculateTotal');
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
      const subject: EstimateLineItemService = TestBed.inject(EstimateLineItemService);

      const estimateLineItem = <EstimateLineItem>{
        assemblyCount: 12,
        assemblyLength: 35,
        children: [
          {
            discountMultiplier: 2,
            quantity: undefined,
            unitPrice: 3,
            netPrice: 3,
            laborTotal: 5,
            labor: 2,
            assemblyProperties: {
              itemFrequency: 1,
              itemQuantity: 2,
              calculationBase: CalculationBaseType.Count,
            },
            measureType: ItemMeasureType.Count,
            priceQuantity: 100,
            laborQuantity: 10,
          },
          {
            discountMultiplier: null,
            quantity: undefined,
            unitPrice: null,
            netPrice: null,
            laborTotal: 10,
            labor: 2,
            assemblyProperties: {
              itemFrequency: 1,
              itemQuantity: 2,
              calculationBase: CalculationBaseType.Count,
            },
            measureType: ItemMeasureType.Length,
            priceQuantity: 10,
            laborQuantity: 100,
          },
          {
            discountMultiplier: undefined,
            quantity: undefined,
            unitPrice: undefined,
            netPrice: undefined,
            laborTotal: 3,
            labor: 2,
            assemblyProperties: {
              itemFrequency: 1,
              itemQuantity: 2,
              calculationBase: CalculationBaseType.Count,
            },
            measureType: ItemMeasureType.Length,
            priceQuantity: 10,
            laborQuantity: 100,
          },
        ],
      };
      let resultResponse: any;
      subject.calculateLengthCountAssemblyPriceLabor(estimateLineItem).subscribe((result) => (resultResponse = result));

      const estimateLineItemURI = TestBed.inject(ESTIMATE_LINE_ITEM_BASE_URI);
      const request = httpTestingController.expectOne(
        `${estimateLineItemURI}/v2/assemblylineitem/calculate-pricelabor`
      );

      const expectedRequestModel = {
        assemblyCount: 12,
        assemblyLength: 35,
        assemblyContents: [
          {
            discountMultiplier: 2,
            quantity: undefined,
            unitPrice: 3,
            netPrice: 3,
            labor: 2,
            assemblyProperties: {
              itemFrequency: 1,
              itemQuantity: 2,
              calculationBase: CalculationBaseType.Count,
            },
            measureType: ItemMeasureType.Count,
            priceQuantity: 100,
            laborQuantity: 10,
          },
          {
            discountMultiplier: 1,
            quantity: undefined,
            unitPrice: 0,
            netPrice: 0,
            labor: 2,
            assemblyProperties: {
              itemFrequency: 1,
              itemQuantity: 2,
              calculationBase: CalculationBaseType.Count,
            },
            measureType: ItemMeasureType.Length,
            priceQuantity: 10,
            laborQuantity: 100,
          },
          {
            discountMultiplier: 1,
            quantity: undefined,
            unitPrice: 0,
            netPrice: 0,
            labor: 2,
            assemblyProperties: {
              itemFrequency: 1,
              itemQuantity: 2,
              calculationBase: CalculationBaseType.Count,
            },
            measureType: ItemMeasureType.Length,
            priceQuantity: 10,
            laborQuantity: 100,
          },
        ],
      };

      expect(request.request.method).toEqual('POST');
      expect(request.request.body).toEqual(expectedRequestModel);
      expect(calculateTotalSpy).toHaveBeenCalledTimes(estimateLineItem.children.length);

      const expectedResult = <AssemblyPriceLabor>{};
      request.flush(expectedResult);

      expect(resultResponse).toBeDefined();
    });
  });

  it('should load custom items with appropriate url', () => {
    const getStore = (options: any) => {
      const store = new CustomStore(options);
      store.load = (): any => {
        return Promise.resolve([{ id: 123, itemName: 'widget' }]);
      };
      return store;
    };

    const options: AspNetData.Options = {
      key: 'id',
      onBeforeSend: (method: any, options: any) => {},
      loadUrl: `summaryURI`,
      errorHandler: (error) => {},
    };

    const createStoreSpy = jest.spyOn(AspNetData, 'createStore').mockReturnValue(getStore(options));

    const requestOptions: RequestOptions = {
      filterOptions: <FilterOptions>{
        catalog: Catalog.Custom,
        estimateId: 'testEstimateId',
      },
    };

    const service: EstimateLineItemService = TestBed.inject(EstimateLineItemService);
    service.getDataSourceConfiguration(null, requestOptions);

    const estimateLineItemURI = TestBed.inject(ESTIMATE_LINE_ITEM_BASE_URI);
    expect(createStoreSpy.mock.calls[0][0].loadUrl).toEqual(
      `${estimateLineItemURI}/customlineitem/records/custom-items`
    );
  });

  it('should notify with an update failed message for update request failure', () => {
    const translocoService = TestBed.inject(TranslocoService);
    const toastService = TestBed.inject(ToastService);

    jest.spyOn(toastService, 'error');
    jest
      .spyOn(translocoService, 'translate')
      .mockImplementation((args) => 'estimateTakeoffFeature.changeNotSavedMessage')
      .mockReturnValue('changeNotSavedMessage');

    const getMockStore = (options: any) => {
      const store = new CustomStore(options);
      return store;
    };

    let configuredOptions: AspNetData.Options;
    jest.spyOn(AspNetData, 'createStore').mockImplementation((options) => {
      configuredOptions = options;
      return getMockStore(options);
    });

    const requestOptions: RequestOptions = {
      filterOptions: <FilterOptions>{
        catalog: Catalog.Custom,
        estimateId: 'testEstimateId',
      },
    };
    const service: EstimateLineItemService = TestBed.inject(EstimateLineItemService);
    service.getDataSourceConfiguration(null, requestOptions);

    // Act
    configuredOptions.onBeforeSend('update', {});
    configuredOptions.errorHandler({ message: 'error' } as Error);

    expect(toastService.error).toHaveBeenCalledWith('changeNotSavedMessage');
  });
  it('should notify with a failed message for non-update request failures', () => {
    const toastService = TestBed.inject(ToastService);
    jest.spyOn(toastService, 'error');

    const getMockStore = (options: any) => {
      const store = new CustomStore(options);
      return store;
    };

    let configuredOptions: AspNetData.Options;
    jest.spyOn(AspNetData, 'createStore').mockImplementation((options) => {
      configuredOptions = options;
      return getMockStore(options);
    });

    const requestOptions: RequestOptions = {
      filterOptions: <FilterOptions>{
        catalog: Catalog.Custom,
        estimateId: 'testEstimateId',
      },
    };
    const service: EstimateLineItemService = TestBed.inject(EstimateLineItemService);
    service.getDataSourceConfiguration(null, requestOptions);

    // Act
    configuredOptions.onBeforeSend('load', {});
    configuredOptions.errorHandler({ message: 'load error' } as Error);

    expect(toastService.error).toHaveBeenCalledWith('load error');
  });

  describe('replaceEstimateLineItem', () => {
    [true, false].forEach((isReplaceAllEnabled) =>
      it('should replace the EstimateLineItem', () => {
        const selectedLineItem: EstimateLineItem = {
          catalog: Catalog.Luckins,
          catalogNumber: '12345',
          discountMultiplier: 1,
          estimateId: '888',
          itemId: '1',
          itemDescription: 'Test description',
          itemType: 'itemType',
          labor: 0,
          laborTotal: 0,
          manufacturer: 'test manufacturer',
          material: ' ',
          netPrice: 0,
          origin: Origin.Manual,
          priceTotal: 0,
          priceQuantity: 100,
          laborQuantity: 100,
          sizeString: 'No Size',
          sizes: [],
          unitPrice: 123.89,
          quantity: 0,
          wbsMetadata: {},
          isAssembly: false,
        } as EstimateLineItem;

        const requestData = {
          itemToReplaceId: '123456',
          itemId: '2',
          estimateId: '888',
          substituteItem: selectedLineItem,
          sizeString: '2',
          isReplaceAllEnabled: isReplaceAllEnabled,
        };

        const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
        const subject: EstimateLineItemService = TestBed.inject(EstimateLineItemService);

        subject.replaceEstimateLineItem(requestData).subscribe();

        const estimateLineItemURI = TestBed.inject(ESTIMATE_LINE_ITEM_BASE_URI);
        const request = httpTestingController.expectOne(`${estimateLineItemURI}/v2/estimatelineitem/records/replace`);
        expect(request.request.body.substituteItem.id).toBeUndefined();
        expect(request.request.method).toEqual('PUT');
        expect(request.request.body.estimateId).toEqual(requestData.estimateId);
        expect(request.request.body.itemToReplaceId).toEqual(requestData.itemToReplaceId);
        expect(request.request.body.substituteItem).toEqual(requestData.substituteItem);
        expect(request.request.body.sizeString).toEqual(requestData.sizeString);
        expect(request.request.body.itemId).toEqual(requestData.itemId);
      })
    );

    it('should call notifyEstimateItemUpdate when request succeeds and contains an itemId', () => {
      // Arrange
      const requestData = { itemId: 'test-id' };
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
      const subject: EstimateLineItemService = TestBed.inject(EstimateLineItemService);

      // Act
      subject.replaceEstimateLineItem(requestData).subscribe();

      // Assert - respond to the HTTP request
      const estimateLineItemURI = TestBed.inject(ESTIMATE_LINE_ITEM_BASE_URI);
      const request = httpTestingController.expectOne(`${estimateLineItemURI}/v2/estimatelineitem/records/replace`);
      request.flush({ success: true });

      // Assert - verify the notification was triggered
      expect(estimateItemUpdateNotificationsService.notifyEstimateItemUpdate).toHaveBeenCalledTimes(1);
    });

    it('should not call notifyEstimateItemUpdate when request succeeds but request has no itemId', () => {
      // Arrange
      const requestData = { otherData: 'test' }; // Missing itemId
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
      const subject: EstimateLineItemService = TestBed.inject(EstimateLineItemService);

      // Act
      subject.replaceEstimateLineItem(requestData).subscribe();

      // Assert - respond to the HTTP request
      const estimateLineItemURI = TestBed.inject(ESTIMATE_LINE_ITEM_BASE_URI);
      const request = httpTestingController.expectOne(`${estimateLineItemURI}/v2/estimatelineitem/records/replace`);
      request.flush({ success: true });

      // Assert - verify the notification was not triggered
      expect(estimateItemUpdateNotificationsService.notifyEstimateItemUpdate).not.toHaveBeenCalled();
    });

    it('should not call notifyEstimateItemUpdate when request fails', () => {
      // Arrange
      const requestData = { itemId: 'test-id' };
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
      const subject: EstimateLineItemService = TestBed.inject(EstimateLineItemService);

      // Act
      subject.replaceEstimateLineItem(requestData).subscribe();

      // Assert - respond with error to the HTTP request
      const estimateLineItemURI = TestBed.inject(ESTIMATE_LINE_ITEM_BASE_URI);
      const request = httpTestingController.expectOne(`${estimateLineItemURI}/v2/estimatelineitem/records/replace`);
      request.flush({ message: 'Network error' }, { status: 500, statusText: 'Server Error' });

      // Assert - verify the notification was not triggered
      expect(estimateItemUpdateNotificationsService.notifyEstimateItemUpdate).not.toHaveBeenCalled();
    });
  });

  test.each([
    ['1/2', encodeURIComponent('1/2')],
    ['#3 34', encodeURIComponent('#3 34')],
    ['No size', encodeURIComponent('No size')],
    ['6x6', encodeURIComponent('6x6')],
  ])('should get the count of estimate line items when the size is not null', (sizeString, encodedSize) => {
    let emittedResult = null;
    const estimateId = '1234';
    const lineItemId = '1';
    const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
    const subject: EstimateLineItemService = TestBed.inject(EstimateLineItemService);
    subject.getItemsCount(estimateId, lineItemId, sizeString).subscribe((result) => (emittedResult = result));

    const estimateLineItemURI = TestBed.inject(ESTIMATE_LINE_ITEM_BASE_URI);
    const request = httpTestingController.expectOne(
      `${estimateLineItemURI}/v2/estimatelineitem/records/items-count/${estimateId}/${lineItemId}?sizeString=${encodedSize}`
    );

    expect(request.request.method).toEqual('GET');
    request.flush('true');
    expect(emittedResult).toBeTruthy();
  });

  [null, undefined].forEach((size) =>
    it('should get the count of estimate line items when the size is null or undefined', () => {
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
      const subject: EstimateLineItemService = TestBed.inject(EstimateLineItemService);

      let emittedResult = null;
      const estimateId = '1234';
      const lineItemId = '1';
      const sizeString = size;
      subject.getItemsCount(estimateId, lineItemId, sizeString).subscribe((result) => (emittedResult = result));

      const estimateLineItemURI = TestBed.inject(ESTIMATE_LINE_ITEM_BASE_URI);
      const request = httpTestingController.expectOne(
        `${estimateLineItemURI}/v2/estimatelineitem/records/items-count/${estimateId}/${lineItemId}`
      );

      expect(request.request.method).toEqual('GET');
      request.flush('true');
      expect(emittedResult).toBeTruthy();
    })
  );

  describe('getAnnotationsByEstimateIdAndGroupTypes', () => {
    it('should call the annotations service to get the items by annotationGroupIds', () => {
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
      const subject: EstimateLineItemService = TestBed.inject(EstimateLineItemService);

      const annotationGroupIds = ['1', '2'];
      const estimateId = 'estimate-id-1';

      subject.getItemsByAnnotationGroupIds(annotationGroupIds, estimateId).subscribe();

      const estimateLineItemURI = TestBed.inject(ESTIMATE_LINE_ITEM_BASE_URI);
      const req = httpTestingController.expectOne(
        `${estimateLineItemURI}/v2/estimatelineitem/records/annotationGroupIds?AnnotationGroupIds=${annotationGroupIds[0]}&AnnotationGroupIds=${annotationGroupIds[1]}&EstimateId=${estimateId}`
      );
      expect(req.request.method).toEqual('GET');
    });
  });

  it('updateEstimateLineItemsWbs() should update estimate line items with WBS values when call', () => {
    const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
    const subject: EstimateLineItemService = TestBed.inject(EstimateLineItemService);

    const wbsUpdateRequest: WbsUpdate = {
      estimateId: 'test-estimate-id',
      lineIds: ['line1', 'line2', 'line3'],
      workBreakdown1: { value: 'WBS1', action: WbsUpdateAction.Set },
      workBreakdown2: { value: 'WBS2', action: WbsUpdateAction.Set },
      workBreakdown3: { value: 'WBS3', action: WbsUpdateAction.Set },
      workBreakdown4: { value: 'WBS4', action: WbsUpdateAction.Set },
    };

    const results = [];
    subject.updateEstimateLineItemsWbs(wbsUpdateRequest).subscribe((result) => {
      results.push(result);
    });

    const estimateLineItemURI = TestBed.inject(ESTIMATE_LINE_ITEM_BASE_URI);
    const request = httpTestingController.expectOne(`${estimateLineItemURI}/v2/estimatelineitem/records/wbsupdate`);

    expect(request.request.method).toEqual('POST');
    expect(request.request.body).toEqual({
      EstimateId: wbsUpdateRequest.estimateId,
      LineIds: wbsUpdateRequest.lineIds,
      WorkBreakdown1: wbsUpdateRequest.workBreakdown1,
      WorkBreakdown2: wbsUpdateRequest.workBreakdown2,
      WorkBreakdown3: wbsUpdateRequest.workBreakdown3,
      WorkBreakdown4: wbsUpdateRequest.workBreakdown4,
    });

    request.flush(true);

    expect(results.length).toEqual(1);
    expect(results[0]).toBe(true);
  });
});
