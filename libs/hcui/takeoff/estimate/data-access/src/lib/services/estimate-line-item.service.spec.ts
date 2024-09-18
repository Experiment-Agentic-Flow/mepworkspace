import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { of } from 'rxjs';
import { EstimateLineItemService } from './estimate-line-item.service';
import { EstimateTakeoffFacade } from '../+state/estimate-takeoff.facade';
import { CalculationBaseType, Catalog, ItemMeasureType } from '@hcworkspace/data-models/estimate-models';
import { AuditTrailLoadService } from './audit-trail-load.service';
import { FilterOptions } from '../models/filter-options';
import $ from 'jquery';
import { RequestOptions } from '../models/request-options';
import * as AspNetData from 'devextreme-aspnet-data-nojquery';
import CustomStore from 'devextreme/data/custom_store';
import { TranslocoService, TranslocoTestingModule } from '@ngneat/transloco';
import { MockService } from 'ng-mocks';
import { ToastService } from '@hcworkspace/shared/legacy/utils-common';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { auditTrailLoadedSuccess } from '../+state/estimate-takeoff.actions';
import { using } from 'jasmine-test-cases';
import { AssemblyCalculationService } from './assembly-calculation.service';
import { EstimateLineItem, Origin } from '@hcworkspace/takeoff/estimate/model';
import { StateService } from '../application-services/state.service';
import { ESTIMATE_LINE_ITEM_BASE_URI } from '@hcworkspace/hcui/takeoff/tokens';
import { AssemblyPriceLabor } from '@hcworkspace/hcui/takeoff/assemblies/model';

describe('EstimateLineItemService', () => {
  const accessTokenValue = 'accessToken';

  beforeEach(() => {
    const estimateTakeoffFacadeStub = MockService(EstimateTakeoffFacade);

    const stateServiceStub = MockService(StateService, {
      accessToken$: of(accessTokenValue),
    });

    const auditTrailLoadServiceStub: AuditTrailLoadService = <any>{
      getLoadFunction() {},
    };

    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule, 
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
             defaultLang: 'en',
          }
        }),
      ],
      providers: [
        EstimateLineItemService,
        { provide: ESTIMATE_LINE_ITEM_BASE_URI, useFactory: () => 'http://estimatelineitem.service' },
        { provide: EstimateTakeoffFacade, useFactory: () => estimateTakeoffFacadeStub },
        { provide: AuditTrailLoadService, useFactory: () => auditTrailLoadServiceStub },
        { provide: ToastService, useFactory: () => MockService(ToastService) },
        { provide: AssemblyCalculationService, useFactory: () => MockService(AssemblyCalculationService) },
        { provide: StateService, useFactory: () => stateServiceStub },
        provideMockStore(),
      ],
    });
  });

  it('should be created', () => {
    const service: EstimateLineItemService = TestBed.inject(EstimateLineItemService);
    expect(service).toBeTruthy();
  });

  it('should validate that an estimate id has been specified', () => {
    const estimateLineItemSummaryService = TestBed.inject(EstimateLineItemService);
    const getStore = (options: any) => {
      const store = new CustomStore(options);
      const deferred = $.Deferred();
      const _ = new Promise<any>((resolve, _) => resolve([{ id: 123, itemName: 'widget' }])).then((value) =>
        deferred.resolve(value)
      );
      store.load = (): any => {
        return deferred.promise();
      };
      return store;
    };
    const options: AspNetData.Options = {
      key: 'id',
      onBeforeSend: (method: any, options: any) => {},
      loadUrl: `summaryURI`,
      errorHandler: (error) => {},
    };

    spyOn(AspNetData, 'createStore').and.returnValue(getStore(options));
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

    spyOn(auditTrailLoadService, 'getLoadFunction').and.returnValue(() => {
      const deferred = $.Deferred();
      const _ = new Promise<any>((resolve, _) => resolve([{ id: 123, itemName: 'widget' }])).then((value) =>
        deferred.resolve(value)
      );

      return deferred.promise();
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
    result.load().done((result) => expect(result[0].id).toEqual(123));
  });

  it('should append token on header before making request', () => {
    const getStore = (options: any) => {
      const store = new CustomStore(options);
      const deferred = $.Deferred();
      const _ = new Promise<any>((resolve, _) => resolve([{ id: 123, itemName: 'widget' }])).then((value) =>
        deferred.resolve(value)
      );
      store.load = (): any => {
        return deferred.promise();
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

    const createStoreSpy = spyOn(AspNetData, 'createStore').and.returnValue(getStore(options));
    const requestoptions: RequestOptions = {
      filterOptions: <FilterOptions>{
        catalog: 'Custom',
        estimateId: '123',
      },
    };
    estimateLineItemService.getDataSourceConfiguration(null, requestoptions);
    const beforeSendOptions = { headers: <any>{} };
    createStoreSpy.calls.first().args[0].onBeforeSend(undefined, beforeSendOptions);

    expect(beforeSendOptions.headers.Authorization).toEqual(`Bearer ${accessTokenValue}`);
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
    const request = httpTestingController.expectOne(`${estimateLineItemURI}/assemblylineitem`);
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
    const request = httpTestingController.expectOne(`${estimateLineItemURI}/assemblylineitem/replace`);
    expect(request.request.method).toEqual('POST');
    expect(request.request.body).toEqual(assembly);
  });

  it('duplicateAssembly() should duplicate the AssemblyLineItem', () => {
    const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
    const subject: EstimateLineItemService = TestBed.inject(EstimateLineItemService);

    const assembly: EstimateLineItem = <EstimateLineItem>{
      id: '55',
      isAssembly: true,
      children: [
        {
          discountMultiplier: 1,
          quantity: 2,
          unitPrice: 3,
          laborTotal: 5,
          measureType: ItemMeasureType.Count,
        },
        {
          discountMultiplier: 6,
          quantity: 7,
          unitPrice: 8,
          laborTotal: 10,
          measureType: ItemMeasureType.Length,
        },
      ],
    };
    
    subject.duplicateAssembly(assembly).subscribe();

    const estimateLineItemURI = TestBed.inject(ESTIMATE_LINE_ITEM_BASE_URI);
    const request = httpTestingController.expectOne(`${estimateLineItemURI}/assemblylineitem/duplicate`);
    expect(request.request.method).toEqual('POST');
    expect(request.request.body).toEqual(assembly);
  });

  it('getDataSourceConfiguration should not set loadFunction when is undefined', () => {
    const auditTrailLoadService = TestBed.inject(AuditTrailLoadService);

    spyOn(auditTrailLoadService, 'getLoadFunction').and.returnValue(undefined);

    const requestOptions: RequestOptions = {
      filterOptions: <FilterOptions>{
        catalog: 'Custom',
        estimateId: '123',
      },
    };

    const service: EstimateLineItemService = TestBed.inject(EstimateLineItemService);
    const result: any = service.getDataSourceConfiguration(null, requestOptions);

    expect(result).toBeDefined();

    result.load().done((result) => expect(result).toBeUndefined());
  });

  it('getDataSourceConfiguration should set the filter with estimateId and catalog', () => {
    const auditTrailLoadService = TestBed.inject(AuditTrailLoadService);

    spyOn(auditTrailLoadService, 'getLoadFunction').and.returnValue(() => {
      const deferred = $.Deferred();
      const _ = new Promise<any>((resolve, _) => resolve([{ id: 123, itemName: 'widget' }])).then((value) =>
        deferred.resolve(value)
      );

      return deferred.promise();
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

    spyOn(auditTrailLoadService, 'getLoadFunction').and.returnValue(() => {
      const deferred = $.Deferred();
      const _ = new Promise<any>((resolve, _) => resolve([{ id: 123, itemName: 'widget' }])).then((value) =>
        deferred.resolve(value)
      );

      return deferred.promise();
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

    spyOn(auditTrailLoadService, 'getLoadFunction').and.returnValue(() => {
      const deferred = $.Deferred();
      const _ = new Promise<any>((resolve, _) => resolve([{ id: 123, itemName: 'test item' }])).then((value) =>
        deferred.resolve(value)
      );

      return deferred.promise();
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

  it('getDataSourceConfiguration should be configured to dispatch an action to flag that the summary grid has loaded', async () => {
    const auditTrailLoadService = TestBed.inject(AuditTrailLoadService);

    spyOn(auditTrailLoadService, 'getLoadFunction').and.returnValue(() => {
      const deferred = $.Deferred();
      const _ = new Promise<any>((resolve, _) => resolve([{ id: 123, itemName: 'test item' }])).then((value) =>
        deferred.resolve(value)
      );

      return deferred.promise();
    });

    const requestOptions: RequestOptions = {
      filterOptions: <FilterOptions>{
        catalog: 'Custom',
        estimateId: '5558-9666',
      },
      distinctBy: 'ItemId',
    };

    const store = TestBed.inject(MockStore);
    store.dispatch = jasmine.createSpy('dispatch');

    const service: EstimateLineItemService = TestBed.inject(EstimateLineItemService);
    const result = service.getDataSourceConfiguration(null, requestOptions);

    await result.load();

    expect(store.dispatch).toHaveBeenCalledWith(auditTrailLoadedSuccess());
  });

  it('should save the EstimateLineItem', () => {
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

    subject.createEstimateLineItem(estimateLineItem).subscribe();

    const estimateLineItemURI = TestBed.inject(ESTIMATE_LINE_ITEM_BASE_URI);
    const request = httpTestingController.expectOne(`${estimateLineItemURI}/v2/estimatelineitem`);
    expect(request.request.method).toEqual('POST');
  });

  [null, undefined, ''].forEach((itemId) => {
    it('createEstimateLineItem() should make a post call to the create custom estimate line item endpoint when there is a new custom item to be created', () => {
      const estimateLineItem: EstimateLineItem = {
        id: 'id',
        catalog: Catalog.Custom,
        catalogNumber: '12345',
        discountMultiplier: 1,
        estimateId: '1',
        itemId: itemId,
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
      subject.createEstimateLineItem(estimateLineItem).subscribe((eli) => {
        results.push(eli);
      });
      const estimateLineItemURI = TestBed.inject(ESTIMATE_LINE_ITEM_BASE_URI);
      const request = httpTestingController.expectOne(`${estimateLineItemURI}/customlineitem`);
      request.flush(estimateLineItem);

      expect(results.length).toEqual(1);
      expect(results[0]).toEqual(estimateLineItem);
      expect(request.request.method).toEqual('POST');
    });
  });

  it('createEstimateLineItem() should make a post call to the create estimate line item endpoint when there is a new custom assembly line item to be created', () => {
    const estimateLineItem: EstimateLineItem = {
      id: 'id',
      catalog: Catalog.Custom,
      catalogNumber: '12345',
      discountMultiplier: 1,
      estimateId: '1',
      itemId: '12',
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
      isAssembly: true,
      laborValues: {},
    };

    const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
    const subject: EstimateLineItemService = TestBed.inject(EstimateLineItemService);

    const results = [];
    subject.createEstimateLineItem(estimateLineItem).subscribe((eli) => {
      results.push(eli);
    });

    const estimateLineItemURI = TestBed.inject(ESTIMATE_LINE_ITEM_BASE_URI);
    const request = httpTestingController.expectOne(`${estimateLineItemURI}/v2/estimatelineitem`);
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

  it('should update the EstimateLineItem Quantity', () => {
    const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
    const subject: EstimateLineItemService = TestBed.inject(EstimateLineItemService);

    subject.updateEstimateLineItemQuantity('123456', 45.98).subscribe();

    const estimateLineItemURI = TestBed.inject(ESTIMATE_LINE_ITEM_BASE_URI);
    const request = httpTestingController.expectOne(`${estimateLineItemURI}/v2/estimatelineitem/records`);
    expect(request.request.method).toEqual('PUT');
    expect(request.request.body).toEqual(new FormData());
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

  it('should duplicate the EstimateLineItem', () => {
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

    subject.duplicateEstimateLineItem(estimateLineItem).subscribe();

    const estimateLineItemURI = TestBed.inject(ESTIMATE_LINE_ITEM_BASE_URI);
    const request = httpTestingController.expectOne(
      `${estimateLineItemURI}/v2/estimatelineitem/records/duplicate`
    );
    expect(request.request.method).toEqual('POST');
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
    fit('should make an API version 2.0 request to calculate price/labor information with the specified assembly line item details', () => {
      const stateService: StateService = TestBed.inject(StateService);
      stateService.accessToken$ = of(accessTokenValue);
      const assemblyCalculationService: AssemblyCalculationService = TestBed.inject(AssemblyCalculationService);
      const calculateTotalSpy = spyOn(assemblyCalculationService, 'calculateTotal');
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
          }
        ],
      };
      let resultResponse: any;
      subject
        .calculateLengthCountAssemblyPriceLabor(estimateLineItem)
        .subscribe((result) => (resultResponse = result));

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
          }
        ]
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
      const deferred = $.Deferred();
      const _ = new Promise<any>((resolve, _) => resolve([{ id: 123, itemName: 'widget' }])).then((value) =>
        deferred.resolve(value)
      );
      store.load = (): any => {
        return deferred.promise();
      };
      return store;
    };
    const options: AspNetData.Options = {
      key: 'id',
      onBeforeSend: (method: any, options: any) => {},
      loadUrl: `summaryURI`,
      errorHandler: (error) => {},
    };
    const createStoreSpy = spyOn(AspNetData, 'createStore').and.returnValue(getStore(options));
    const requestOptions: RequestOptions = {
      filterOptions: <FilterOptions>{
        catalog: Catalog.Custom,
        estimateId: 'testEstimateId',
      },
    };

    const service: EstimateLineItemService = TestBed.inject(EstimateLineItemService);
    service.getDataSourceConfiguration(null, requestOptions);

    const estimateLineItemURI = TestBed.inject(ESTIMATE_LINE_ITEM_BASE_URI);
    expect(createStoreSpy.calls.first().args[0].loadUrl).toEqual(
      `${estimateLineItemURI}/customlineitem/records/custom-items`
    );
  });

  it('should notify with an update failed message for update request failure', () => {
    const translocoService = TestBed.inject(TranslocoService);
    const toastService = TestBed.inject(ToastService);

    spyOn(toastService, 'error');
    translocoService.translate = jasmine
      .createSpy('translate')
      .withArgs('estimateTakeoffFeature.changeNotSavedMessage')
      .and.returnValue('changeNotSavedMessage');

    const getMockStore = (options: any) => {
      const store = new CustomStore(options);
      return store;
    };

    let configuredOptions: AspNetData.Options;
    spyOn(AspNetData, 'createStore').and.callFake((options) => {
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
    configuredOptions.errorHandler(<any>{ message: 'error' });

    expect(toastService.error).toHaveBeenCalledWith('changeNotSavedMessage');
  });

  it('should notify with a failed message for non-update request failures', () => {
    const toastService = TestBed.inject(ToastService);
    spyOn(toastService, 'error');

    const getMockStore = (options: any) => {
      const store = new CustomStore(options);
      return store;
    };

    let configuredOptions: AspNetData.Options;
    spyOn(AspNetData, 'createStore').and.callFake((options) => {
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
    configuredOptions.errorHandler(<any>{ message: 'load error' });

    expect(toastService.error).toHaveBeenCalledWith('load error');
  });

  [true, false].forEach((isReplaceAllEnabled) =>
    it('should replace the EstimateLineItem', () => {
      const selectedLineItem: EstimateLineItem = <any>{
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
      };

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
      const request = httpTestingController.expectOne(
        `${estimateLineItemURI}/v2/estimatelineitem/records/replace`
      );
      expect(request.request.body.substituteItem.id).toBeUndefined();
      expect(request.request.method).toEqual('PUT');
      expect(request.request.body.estimateId).toEqual(requestData.estimateId);
      expect(request.request.body.itemToReplaceId).toEqual(requestData.itemToReplaceId);
      expect(request.request.body.substituteItem).toEqual(requestData.substituteItem);
      expect(request.request.body.sizeString).toEqual(requestData.sizeString);
      expect(request.request.body.itemId).toEqual(requestData.itemId);
    })
  );

  using
    .cases(
      ['1/2', encodeURIComponent('1/2')],
      ['#3 34', encodeURIComponent('#3 34')],
      ['No size', encodeURIComponent('No size')],
      ['6x6', encodeURIComponent('6x6')]
    )
    .it('should get the count of estimate line items when the size is not null', (sizeString, encodedSize) => {
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
      const subject: EstimateLineItemService = TestBed.inject(EstimateLineItemService);

      let emittedResult = null;
      const estimateId = '1234';
      const lineItemId = '1';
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
});
