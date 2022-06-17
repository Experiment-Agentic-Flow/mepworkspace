import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { Guid } from 'guid-typescript';
import { of } from 'rxjs';
import { EstimateTakeoffConfig } from '../config/estimate-takeoff.config';
import { EstimateLineItemService } from './estimate-line-item.service';
import { EstimateTakeoffFacade } from '../+state/estimate-takeoff.facade';
import {
  Catalog,
  ContentItem,
  EstimateLineItem,
  ItemMeasureType,
  EstimateLineItemCreationConfig,
  Origin,
} from '@hcworkspace/data-models/estimate-models';
import { AuditTrailLoadService } from './audit-trail-load.service';
import { FilterOptions } from '../models/filter-options';
import * as $ from 'jquery';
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

describe('EstimateLineItemService', () => {
  beforeEach(() => {
    const configStub = {};

    const estimateTakeoffFacadeStub = MockService(EstimateTakeoffFacade);

    const auditTrailLoadServiceStub: AuditTrailLoadService = <any>{
      getLoadFunction() {},
    };

    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule, TranslocoTestingModule],
      providers: [
        EstimateLineItemService,
        { provide: EstimateTakeoffConfig, useFactory: () => configStub },
        { provide: EstimateTakeoffFacade, useFactory: () => estimateTakeoffFacadeStub },
        { provide: AuditTrailLoadService, useFactory: () => auditTrailLoadServiceStub },
        { provide: ToastService, useFactory: () => MockService(ToastService) },
        { provide: AssemblyCalculationService, useFactory: () => MockService(AssemblyCalculationService) },
        provideMockStore(),
      ],
    });
  });

  it('should be created', () => {
    const service: EstimateLineItemService = TestBed.inject(EstimateLineItemService);
    expect(service).toBeTruthy();
  });

  it('should validate that an authorization token has been specified', () => {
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
      authorizationToken: '',
      filterOptions: <FilterOptions>{
        catalog: 'Custom',
        estimateId: 'testEstimateId',
      },
    };
    expect(() => estimateLineItemSummaryService.getDataSourceConfiguration(null, requestOptions)).toThrow();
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
      authorizationToken: 'accessToken',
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
      authorizationToken: 'accessToken',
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
      authorizationToken: 'token',
      filterOptions: <FilterOptions>{
        catalog: 'Custom',
        estimateId: '123',
      },
    };
    estimateLineItemService.getDataSourceConfiguration(null, requestoptions);
    const beforeSendOptions = { headers: <any>{} };
    createStoreSpy.calls.first().args[0].onBeforeSend(undefined, beforeSendOptions);

    expect(beforeSendOptions.headers.Authorization).toEqual('Bearer token');
  });

  it('createAssembly() should post the AssemblyLineItem', () => {
    const config = TestBed.inject(EstimateTakeoffConfig);
    config.estimateLineItemURI = 'https://estimatelineitemservice';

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
          priceLaborUnit: 4,
          laborTotal: 5,
          measureType: ItemMeasureType.Count,
          assemblyLength: 0,
          assemblyCount: 1,
        },
        {
          discountMultiplier: 6,
          quantity: 7,
          unitPrice: 8,
          priceLaborUnit: 9,
          laborTotal: 10,
          measureType: ItemMeasureType.Length,
          assemblyLength: 10,
          assemblyCount: 0,
        },
      ],
    };
    subject.createAssembly(assembly).subscribe();

    const request = httpTestingController.expectOne(`${config.estimateLineItemURI}/assemblylineitem`);
    expect(request.request.method).toEqual('POST');
    expect(request.request.body).toEqual(assembly);
  });

  it('duplicateAssembly() should duplicate the AssemblyLineItem', () => {
    const config = TestBed.inject(EstimateTakeoffConfig);
    config.estimateLineItemURI = 'https://estimatelineitemservice';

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
          priceLaborUnit: 4,
          laborTotal: 5,
          measureType: ItemMeasureType.Count,
        },
        {
          discountMultiplier: 6,
          quantity: 7,
          unitPrice: 8,
          priceLaborUnit: 9,
          laborTotal: 10,
          measureType: ItemMeasureType.Length,
        },
      ],
    };
    const isDuplicate = true;
    subject.duplicateAssembly(assembly, isDuplicate).subscribe();

    const request = httpTestingController.expectOne(`${config.estimateLineItemURI}/assemblylineitem/duplicate`);
    expect(request.request.method).toEqual('POST');
    expect(request.request.body).toEqual(assembly);
  });

  it('getDataSourceConfiguration should not set loadFunction when is undefined', () => {
    const auditTrailLoadService = TestBed.inject(AuditTrailLoadService);

    spyOn(auditTrailLoadService, 'getLoadFunction').and.returnValue(undefined);

    const requestOptions: RequestOptions = {
      authorizationToken: 'accessToken',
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
      authorizationToken: 'accessToken',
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
      authorizationToken: 'accessToken',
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
      authorizationToken: 'accessToken',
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
      authorizationToken: 'accessToken',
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
      priceLaborUnit: 100,
      priceLaborUnitDisplayValue: '100',
      priceQuantity: 1,
      laborQuantity: 1,
      sizeString: 'No Size',
      sizes: [],
      unitPrice: 123.89,
      quantity: 0,
      wbsMetadata: {},
      isAssembly: false,
    };

    const config = TestBed.inject(EstimateTakeoffConfig);
    config.estimateLineItemURI = 'http://estimatelineitem.service';

    const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
    const subject: EstimateLineItemService = TestBed.inject(EstimateLineItemService);

    subject.createEstimateLineItem(estimateLineItem).subscribe();

    const request = httpTestingController.expectOne('http://estimatelineitem.service/estimatelineitem');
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
        priceLaborUnit: 100,
        priceLaborUnitDisplayValue: '100',
        priceQuantity: 1,
        laborQuantity: 1,
        sizeString: 'No Size',
        sizes: [],
        unitPrice: 123.89,
        quantity: 0,
        wbsMetadata: {},
        isAssembly: false,
      };

      const config = TestBed.inject(EstimateTakeoffConfig);
      config.estimateLineItemURI = 'http://estimatelineitem.service';

      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
      const subject: EstimateLineItemService = TestBed.inject(EstimateLineItemService);

      const results = [];
      subject.createEstimateLineItem(estimateLineItem).subscribe((eli) => {
        results.push(eli);
      });

      const request = httpTestingController.expectOne('http://estimatelineitem.service/customlineitem');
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
      priceLaborUnit: 100,
      priceLaborUnitDisplayValue: '100',
      priceQuantity: 1,
      laborQuantity: 1,
      sizeString: 'No Size',
      sizes: [],
      unitPrice: 123.89,
      quantity: 0,
      wbsMetadata: {},
      isAssembly: true,
    };

    const config = TestBed.inject(EstimateTakeoffConfig);
    config.estimateLineItemURI = 'http://estimatelineitem.service';

    const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
    const subject: EstimateLineItemService = TestBed.inject(EstimateLineItemService);

    const results = [];
    subject.createEstimateLineItem(estimateLineItem).subscribe((eli) => {
      results.push(eli);
    });

    const request = httpTestingController.expectOne('http://estimatelineitem.service/estimatelineitem');
    request.flush(estimateLineItem);

    expect(results.length).toEqual(1);
    expect(results[0]).toEqual(estimateLineItem);
    expect(request.request.method).toEqual('POST');
  });

  it('should delete the EstimateLineItem', () => {
    const config = TestBed.inject(EstimateTakeoffConfig);
    config.estimateLineItemURI = 'http://estimatelineitem.service';

    const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
    const subject: EstimateLineItemService = TestBed.inject(EstimateLineItemService);

    subject.deleteEstimateLineItem('123456').subscribe();

    const request = httpTestingController.expectOne('http://estimatelineitem.service/estimatelineitem/records');
    expect(request.request.method).toEqual('DELETE');
  });

  it('should delete the EstimateLineItems', () => {
    const config: EstimateTakeoffConfig = TestBed.inject(EstimateTakeoffConfig);
    config.estimateLineItemURI = 'http://estimatelineitem.service';

    const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
    const subject: EstimateLineItemService = TestBed.inject(EstimateLineItemService);

    subject.deleteEstimateLineItems(["id1", "id2"], "id3").subscribe();

    const request = httpTestingController.expectOne('http://estimatelineitem.service/v2/estimatelineitem/records');
    expect(request.request.method).toEqual('DELETE');
  });

  it('should update the EstimateLineItem Quantity', () => {
    const config = TestBed.inject(EstimateTakeoffConfig);
    config.estimateLineItemURI = 'http://estimatelineitem.service';

    const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
    const subject: EstimateLineItemService = TestBed.inject(EstimateLineItemService);

    subject.updateEstimateLineItemQuantity('123456', 45.98).subscribe();

    const request = httpTestingController.expectOne('http://estimatelineitem.service/estimatelineitem/records');
    expect(request.request.method).toEqual('PUT');
    expect(request.request.body).toEqual(new FormData());
  });

  it('should update the EstimateLineItem Quantities', () => {
    const config: EstimateTakeoffConfig = TestBed.inject(EstimateTakeoffConfig);
    config.estimateLineItemURI = 'http://estimatelineitem.service';

    const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
    const subject: EstimateLineItemService = TestBed.inject(EstimateLineItemService);

    const requestData = {
      estimateLineItemId: '123456',
      count: 45.98,
      length: 12.34,
    };
    subject.updateLineItemQuantities(requestData.estimateLineItemId, requestData.count, requestData.length).subscribe();

    const request = httpTestingController.expectOne('http://estimatelineitem.service/estimatelineitem/records');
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
      priceLaborUnit: 100,
      priceLaborUnitDisplayValue: '100',
      priceQuantity: 1,
      laborQuantity: 1,
      sizeString: 'No Size',
      sizes: [],
      unitPrice: 123.89,
      quantity: 0,
      wbsMetadata: {},
      isAssembly: false,
    };

    const config = TestBed.inject(EstimateTakeoffConfig);
    config.estimateLineItemURI = 'http://estimatelineitem.service';

    const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
    const subject: EstimateLineItemService = TestBed.inject(EstimateLineItemService);

    subject.duplicateEstimateLineItem(estimateLineItem).subscribe();

    const request = httpTestingController.expectOne(
      'http://estimatelineitem.service/estimatelineitem/records/duplicate'
    );
    expect(request.request.method).toEqual('POST');
  });

  it('should update the EstimateLineItem when the scale is changed', () => {
    const mockDrawingId = 'mock-drawing-id';
    const mockScaleMultiplier = 10;

    const config = TestBed.inject(EstimateTakeoffConfig);
    config.estimateLineItemURI = 'http://estimatelineitem.service';

    const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
    const subject: EstimateLineItemService = TestBed.inject(EstimateLineItemService);

    subject.updateEstimateItemsOnScaleChange(mockDrawingId, mockScaleMultiplier).subscribe();

    const request = httpTestingController.expectOne(
      `http://estimatelineitem.service/estimatelineitem/change-scale/${mockDrawingId}`
    );
    expect(request.request.method).toEqual('POST');
    expect(request.request.body).toEqual(mockScaleMultiplier);
  });

  describe('customItemExists', () => {
    it('should check for duplicate custom item description', () => {
      const config = TestBed.inject(EstimateTakeoffConfig);
      config.estimateLineItemURI = 'http://estimatelineitem.service';

      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
      const subject: EstimateLineItemService = TestBed.inject(EstimateLineItemService);

      let emittedResult = null;
      subject
        .customItemExists('item-id', 'estimate-id', 'item-description', 'size-string')
        .subscribe((result) => (emittedResult = result));

      const expectedUrl =
        config.estimateLineItemURI +
        '/customlineitem/records/exists?itemId=item-id&estimateId=estimate-id&itemDescription=item-description&sizeString=size-string';

      const request = httpTestingController.expectOne(expectedUrl);
      expect(request.request.method).toEqual('GET');
      request.flush('true');
      expect(emittedResult).toBeTruthy();
    });
  });

  describe('assemblyItemExists', () => {
    it('should check for duplicate assembly item description', () => {
      const config = TestBed.inject(EstimateTakeoffConfig);
      config.estimateLineItemURI = 'http://estimatelineitem.service';

      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
      const subject: EstimateLineItemService = TestBed.inject(EstimateLineItemService);

      let emittedResult = null;
      subject.assemblyItemExists('estimate-id', 'item-description').subscribe((result) => (emittedResult = result));

      const expectedUrl =
        config.estimateLineItemURI +
        '/assemblylineitem/records/exists?estimateId=estimate-id&itemDescription=item-description';

      const request = httpTestingController.expectOne(expectedUrl);
      expect(request.request.method).toEqual('GET');
      request.flush('true');
      expect(emittedResult).toBeTruthy();
    });
  });

  describe('calculateAssemblyPriceLabor', () => {
    it('should make an API request to calculate price/labor information with the specified assembly line item details', () => {
      const config = TestBed.inject(EstimateTakeoffConfig);
      config.estimateLineItemURI = 'http://estimatelineitem.service';

      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
      const subject: EstimateLineItemService = TestBed.inject(EstimateLineItemService);

      const estimateLineItem: EstimateLineItem = <any>{
        children: [
          {
            discountMultiplier: 1,
            quantity: 2,
            unitPrice: 3,
            priceLaborUnit: 4,
            laborTotal: 5,
            priceQuantity: 100,
            laborQuantity: 10,
          },
          {
            discountMultiplier: 6,
            quantity: 7,
            unitPrice: 8,
            priceLaborUnit: 9,
            laborTotal: 10,
            priceQuantity: 10,
            laborQuantity: 100,
          },
        ],
      };
      subject.calculateAssemblyPriceLabor(3, estimateLineItem, false).subscribe();

      const request = httpTestingController.expectOne(
        'http://estimatelineitem.service/estimatelineitem/records/calculate-assembly-pricelabor'
      );
      expect(request.request.method).toEqual('POST');
    });

    it('should make an API version 2.0 request to calculate price/labor information with the specified assembly line item details', () => {
      const config = TestBed.inject(EstimateTakeoffConfig);
      config.estimateLineItemURIV2 = 'http://estimatelineitem.service';

      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
      const subject: EstimateLineItemService = TestBed.inject(EstimateLineItemService);

      const estimateLineItem: EstimateLineItem = <any>{
        children: [
          {
            discountMultiplier: 1,
            quantity: 2,
            unitPrice: 3,
            priceLaborUnit: 4,
            laborTotal: 5,
            priceQuantity: 100,
            laborQuantity: 10,
          },
          {
            discountMultiplier: 6,
            quantity: 7,
            unitPrice: 8,
            priceLaborUnit: 9,
            laborTotal: 10,
            priceQuantity: 10,
            laborQuantity: 100,
          },
        ],
      };
      subject.calculateAssemblyPriceLabor(3, estimateLineItem, true).subscribe();

      const request = httpTestingController.expectOne(
        'http://estimatelineitem.service/assemblylineitem/calculate-assembly-pricelabor'
      );
      expect(request.request.method).toEqual('POST');
    });

    it('should return the calculated price/labor information for the specified assembly line item', () => {
      const config = TestBed.inject(EstimateTakeoffConfig);
      config.estimateLineItemURI = 'http://estimatelineitem.service';

      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
      const subject: EstimateLineItemService = TestBed.inject(EstimateLineItemService);

      const estimateLineItem: EstimateLineItem = <any>{
        children: [
          {
            discountMultiplier: 1,
            quantity: 2,
            unitPrice: 3,
            priceLaborUnit: 4,
            laborTotal: 5,
            priceQuantity: 100,
            laborQuantity: 10,
          },
          {
            discountMultiplier: 6,
            quantity: 7,
            unitPrice: 8,
            priceLaborUnit: 9,
            laborTotal: 10,
            priceQuantity: 10,
            laborQuantity: 100,
          },
        ],
      };
      let resultResponse: any;
      subject.calculateAssemblyPriceLabor(3, estimateLineItem, false).subscribe((result) => (resultResponse = result));

      const request = httpTestingController.expectOne(
        'http://estimatelineitem.service/estimatelineitem/records/calculate-assembly-pricelabor'
      );
      const expectedResult = <any>{};
      request.flush(expectedResult);

      expect(resultResponse).toBeDefined();
    });
  });

  describe('calculateLengthCountAssemblyPriceLabor', () => {
    it('should make an API request to calculate price/labor information with the specified assembly line item details', () => {
      const assemblyCalculationService: AssemblyCalculationService = TestBed.inject(AssemblyCalculationService);
      const calculateTotalSpy = spyOn(assemblyCalculationService, 'calculateTotal');
      const config = TestBed.inject(EstimateTakeoffConfig);
      config.estimateLineItemURI = 'http://estimatelineitem.service';

      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
      const subject: EstimateLineItemService = TestBed.inject(EstimateLineItemService);

      const estimateLineItem: EstimateLineItem = <any>{
        assemblyCount: 12,
        assemblyLength: 35,
        children: [
          {
            discountMultiplier: 1,
            quantity: 2,
            unitPrice: 3,
            priceLaborUnit: 4,
            laborTotal: 5,
            measureType: ItemMeasureType.Count,
            priceQuantity: 100,
            laborQuantity: 10,
          },
          {
            discountMultiplier: 6,
            quantity: 7,
            unitPrice: 8,
            priceLaborUnit: 9,
            laborTotal: 10,
            measureType: ItemMeasureType.Length,
            priceQuantity: 10,
            laborQuantity: 100,
          },
        ],
      };
      let resultResponse: any;
      subject
        .calculateLengthCountAssemblyPriceLabor(estimateLineItem, false, false)
        .subscribe((result) => (resultResponse = result));

      const request = httpTestingController.expectOne(
        'http://estimatelineitem.service/assemblylineitem/calculate-pricelabor'
      );
      const expectedResult = <any>{};
      request.flush(expectedResult);

      expect(resultResponse).toBeDefined();

      expect(request.request.method).toEqual('POST');
      expect(calculateTotalSpy).toHaveBeenCalledTimes(estimateLineItem.children.length);
    });

    it('should make an API version 2.0 request to calculate price/labor information with the specified assembly line item details', () => {
      const assemblyCalculationService: AssemblyCalculationService = TestBed.inject(AssemblyCalculationService);
      const calculateTotalSpy = spyOn(assemblyCalculationService, 'calculateTotal');
      const config = TestBed.inject(EstimateTakeoffConfig);
      config.estimateLineItemURIV2 = 'http://estimatelineitem.service';

      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
      const subject: EstimateLineItemService = TestBed.inject(EstimateLineItemService);

      const estimateLineItem: EstimateLineItem = <any>{
        assemblyCount: 12,
        assemblyLength: 35,
        children: [
          {
            discountMultiplier: 1,
            quantity: 2,
            unitPrice: 3,
            priceLaborUnit: 4,
            laborTotal: 5,
            measureType: ItemMeasureType.Count,
            priceQuantity: 100,
            laborQuantity: 10,
          },
          {
            discountMultiplier: 6,
            quantity: 7,
            unitPrice: 8,
            priceLaborUnit: 9,
            laborTotal: 10,
            measureType: ItemMeasureType.Length,
            priceQuantity: 10,
            laborQuantity: 100,
          },
        ],
      };
      let resultResponse: any;
      subject
        .calculateLengthCountAssemblyPriceLabor(estimateLineItem, false, true)
        .subscribe((result) => (resultResponse = result));

      const request = httpTestingController.expectOne(
        'http://estimatelineitem.service/assemblylineitem/calculate-pricelabor'
      );
      const expectedResult = <any>{};
      request.flush(expectedResult);

      expect(resultResponse).toBeDefined();

      expect(request.request.method).toEqual('POST');
      expect(calculateTotalSpy).toHaveBeenCalledTimes(estimateLineItem.children.length);
    });
  });

  it('should load custom items with appropriate url', () => {
    const config = TestBed.inject(EstimateTakeoffConfig);
    config.estimateLineItemURI = 'http://estimatelineitem.service';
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
      authorizationToken: 'accessToken',
      filterOptions: <FilterOptions>{
        catalog: Catalog.Custom,
        estimateId: 'testEstimateId',
      },
    };

    const service: EstimateLineItemService = TestBed.inject(EstimateLineItemService);
    service.getDataSourceConfiguration(null, requestOptions);

    expect(createStoreSpy.calls.first().args[0].loadUrl).toEqual(
      `${config.estimateLineItemURI}/customlineitem/records/custom-items`
    );
  });

  it('should notify with an update failed message for update request failure', () => {
    const translocoService = TestBed.inject(TranslocoService);
    const toastService = TestBed.inject(ToastService);
    const config = TestBed.inject(EstimateTakeoffConfig);
    config.estimateLineItemURI = 'http://estimatelineitem.service';

    spyOn(toastService, 'error');
    translocoService.translate = jasmine
      .createSpy('translate')
      .withArgs('estimateTakeoff.changeNotSavedMessage')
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
      authorizationToken: 'authorizationToken',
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
    const config = TestBed.inject(EstimateTakeoffConfig);
    config.estimateLineItemURI = 'http://estimatelineitem.service';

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
      authorizationToken: 'authorizationToken',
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

  describe('addAssemblyItem', () => {
    it('should add an item to the children of the selected assembly', () => {
      const assemblyItem = <ContentItem>{
        itemId: 'itemId',
        itemDescription: 'itemDescription',
        catalog: Catalog.TopazNaElectrical,
        manufacturerName: 'manufacturerName',
        materialName: 'material',
        priceLaborUnit: 1,
        priceLaborUnitMeasure: 'M',
        priceQuantity: 1,
        laborQuantity: 1,
        size: 'size',
        unitPrice: 100,
        laborHours: 10,
        itemType: 'itemType',
        catalogNumber: 'catalogNumber',
        measureType: ItemMeasureType.Count,
        estimateId: '1',
      };

      const estimateTakeoffFacade = TestBed.inject(EstimateTakeoffFacade) as EstimateTakeoffFacade;
      estimateTakeoffFacade.addAssemblyItem = jasmine.createSpy('addAssemblyItem');

      const contentProvider = <any>{
        providerKey: 'topaz-electrical-us',
        getContentDetails() {
          return of(assemblyItem);
        },
      };

      Guid.create = jasmine.createSpy('create').and.returnValue('1');
      const mockCreationConfig: EstimateLineItemCreationConfig = {
        itemId: '1',
        estimateId: '1',
        contentProvider: contentProvider,
        drawingId: 'artoo-detoo',
        drawingName: 'see-threepio',
      };

      const subject: EstimateLineItemService = TestBed.inject(EstimateLineItemService);
      subject.addAssemblyItem(mockCreationConfig).subscribe();

      expect(estimateTakeoffFacade.addAssemblyItem).toHaveBeenCalledWith(
        jasmine.objectContaining({
          id: '1',
          itemId: 'itemId',
          itemDescription: 'itemDescription',
          catalog: Catalog.TopazNaElectrical,
          quantity: 1,
          drawingId: 'artoo-detoo',
          drawingName: 'see-threepio',
        })
      );
    });

    it('should set drawingId and drawingName to null if the item does not contain them', () => {
      const assemblyItem = <ContentItem>{
        itemId: 'itemId',
        itemDescription: 'itemDescription',
        catalog: Catalog.TopazNaElectrical,
        manufacturerName: 'manufacturerName',
        materialName: 'material',
        priceLaborUnit: 1,
        priceLaborUnitMeasure: 'M',
        priceQuantity: 1,
        laborQuantity: 1,
        size: 'size',
        unitPrice: 100,
        laborHours: 10,
        itemType: 'itemType',
        catalogNumber: 'catalogNumber',
        measureType: ItemMeasureType.Count,
        estimateId: '1',
      };

      const estimateTakeoffFacade = TestBed.inject(EstimateTakeoffFacade) as EstimateTakeoffFacade;
      estimateTakeoffFacade.addAssemblyItem = jasmine.createSpy('addAssemblyItem');

      const contentProvider = <any>{
        providerKey: 'topaz-electrical-us',
        getContentDetails() {
          return of(assemblyItem);
        },
      };

      Guid.create = jasmine.createSpy('create').and.returnValue('1');
      const mockCreationConfig: EstimateLineItemCreationConfig = {
        itemId: '1',
        estimateId: '1',
        contentProvider: contentProvider,
      };

      const subject: EstimateLineItemService = TestBed.inject(EstimateLineItemService);
      subject.addAssemblyItem(mockCreationConfig).subscribe();

      expect(estimateTakeoffFacade.addAssemblyItem).toHaveBeenCalledWith(
        jasmine.objectContaining({
          id: '1',
          itemId: 'itemId',
          itemDescription: 'itemDescription',
          catalog: Catalog.TopazNaElectrical,
          quantity: 1,
          drawingId: null,
          drawingName: null,
        })
      );
    });
  });

  describe('getAssemblyContents', () => {
    it('should get list of contents of the estimate assembly line item', () => {
      const config = TestBed.inject(EstimateTakeoffConfig);
      config.estimateLineItemURI = 'http://estimatelineitem.service';

      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
      const subject: EstimateLineItemService = TestBed.inject(EstimateLineItemService);

      let emittedResult = null;
      subject.getAssemblyContents('estimate-id', 'item-id').subscribe((result) => (emittedResult = result));

      const expectedUrl =
        config.estimateLineItemURI +
        '/assemblylineitem/records/get-assembly-contents?estimateId=estimate-id&assemblyLineItemId=item-id';

      const request = httpTestingController.expectOne(expectedUrl);
      expect(request.request.method).toEqual('GET');
      request.flush([]);
      expect(emittedResult).toBeTruthy();
    });
  });

  [true, false].forEach((isReplaceAllEnabled) =>
    it('should replace the EstimateLineItem', () => {
      const selectedLineItem: EstimateLineItem = {
        id: '345667',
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
        priceLaborUnit: 100,
        priceLaborUnitDisplayValue: '100',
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
        selectedLineItem: selectedLineItem,
        sizeString: '2',
        isReplaceAllEnabled: isReplaceAllEnabled,
      };

      const config = TestBed.inject(EstimateTakeoffConfig);
      config.estimateLineItemURI = 'http://estimatelineitem.service';

      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
      const subject: EstimateLineItemService = TestBed.inject(EstimateLineItemService);

      subject.replaceEstimateLineItem(requestData).subscribe();

      const request = httpTestingController.expectOne(`${config.estimateLineItemURI}/estimatelineitem/records/replace`);
      expect(selectedLineItem.id).toEqual(null);
      expect(request.request.method).toEqual('PUT');
      expect(request.request.body.estimateId).toEqual(requestData.estimateId);
      expect(request.request.body.itemToReplaceId).toEqual(requestData.itemToReplaceId);
      expect(request.request.body.substituteItem).toEqual(requestData.selectedLineItem);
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
      const config = TestBed.inject(EstimateTakeoffConfig);
      config.estimateLineItemURI = 'http://estimatelineitem.service';

      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
      const subject: EstimateLineItemService = TestBed.inject(EstimateLineItemService);

      let emittedResult = null;
      const estimateId = '1234';
      const lineItemId = '1';
      subject.getItemsCount(estimateId, lineItemId, sizeString).subscribe((result) => (emittedResult = result));

      const request = httpTestingController.expectOne(
        `${config.estimateLineItemURI}/estimatelineitem/records/items-count/${estimateId}/${lineItemId}?sizeString=${encodedSize}`
      );

      expect(request.request.method).toEqual('GET');
      request.flush('true');
      expect(emittedResult).toBeTruthy();
    });

  [null, undefined].forEach((size) =>
    it('should get the count of estimate line items when the size is null or undefined', () => {
      const config = TestBed.inject(EstimateTakeoffConfig);
      config.estimateLineItemURI = 'http://estimatelineitem.service';

      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
      const subject: EstimateLineItemService = TestBed.inject(EstimateLineItemService);

      let emittedResult = null;
      const estimateId = '1234';
      const lineItemId = '1';
      const sizeString = size;
      subject.getItemsCount(estimateId, lineItemId, sizeString).subscribe((result) => (emittedResult = result));

      const request = httpTestingController.expectOne(
        `http://estimatelineitem.service/estimatelineitem/records/items-count/${estimateId}/${lineItemId}`
      );

      expect(request.request.method).toEqual('GET');
      request.flush('true');
      expect(emittedResult).toBeTruthy();
    })
  );

  describe('createMultipleEstimateLineItems', () => {
    it('should make a request to create multiple EstimateLineItem items', () => {
      const lineItems: EstimateLineItem[] = [<any>{ id: 1 }, <any>{ id: 2 }];

      const config = TestBed.inject(EstimateTakeoffConfig);
      config.estimateLineItemURI = 'http://estimatelineitem.service';

      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
      const subject: EstimateLineItemService = TestBed.inject(EstimateLineItemService);

      subject.createMultipleEstimateLineItems(lineItems).subscribe();

      const request = httpTestingController.expectOne('http://estimatelineitem.service/estimatelineitem/records');
      expect(request.request.method).toEqual('POST');
      expect(request.request.body).toEqual(lineItems);
    });
  });

  describe('getContentItemDetails', () => {
    it('should get the item details', () => {
      const contentItem = <ContentItem>{
        itemId: 'itemId',
        itemDescription: 'itemDescription',
        catalog: Catalog.TopazNaElectrical,
        manufacturerName: 'manufacturerName',
        materialName: 'material',
        priceLaborUnit: 1,
        priceLaborUnitMeasure: 'M',
        priceQuantity: 1,
        laborQuantity: 1,
        size: 'size',
        unitPrice: 100,
        laborHours: 10,
        itemType: 'itemType',
        catalogNumber: 'catalogNumber',
        measureType: ItemMeasureType.Count,
        estimateId: '1',
        quantity: 5,
      };

      const contentProvider = <any>{
        providerKey: 'topaz-electrical-us',
        getContentDetails: jasmine.createSpy('getContentDetails').and.returnValue(of(contentItem)),
      };

      Guid.create = jasmine.createSpy('create').and.returnValue('1');
      const mockCreationConfig: EstimateLineItemCreationConfig = {
        itemId: '1',
        estimateId: '1',
        contentProvider: contentProvider,
        drawingId: 'drawing id 1',
        drawingName: 'drawing 1',
      };

      const subject: EstimateLineItemService = TestBed.inject(EstimateLineItemService);
      let estimateLineItem: EstimateLineItem;
      subject.getContentItemDetails(mockCreationConfig).subscribe((result) => {
        estimateLineItem = result;
      });

      const expectedEstimateLineItem: EstimateLineItem = <any>{
        id: '1',
        itemId: 'itemId',
        itemDescription: 'itemDescription',
        catalog: Catalog.TopazNaElectrical,
        discountMultiplier: 1,
        drawingId: 'drawing id 1',
        drawingName: 'drawing 1',
        estimateId: '1',
        manufacturer: 'manufacturerName',
        catalogNumber: 'catalogNumber',
        material: 'material',
        itemType: 'itemType',
        measureType: ItemMeasureType.Count,
        origin: Origin.Manual,
        priceLaborUnit: 1,
        priceLaborUnitDisplayValue: '1 M',
        priceQuantity: 1,
        laborQuantity: 1,
        quantity: 1,
        sizeString: 'size',
        sizes: [],
        unitPrice: 100,
        labor: 10,
        wbsMetadata: undefined,
        isAssembly: false,
        assemblyItemFrequency: 1,
        assemblyItemQuantity: 1,
        laborTotal: 0,
        netPrice: 0,
        priceTotal: 0,
      };

      expect(estimateLineItem).toEqual(expectedEstimateLineItem);
      expect(mockCreationConfig.contentProvider.getContentDetails).toHaveBeenCalledWith(mockCreationConfig.itemId);
    });

    it('should set drawingId, drawingName to null if the content item does not contain them', () => {
      const contentItem: ContentItem = <any>{
        itemId: 'itemId',
        itemDescription: 'itemDescription',
        estimateId: '1',
        catalog: Catalog.TopazNaElectrical,
      };

      const contentProvider = <any>{
        providerKey: 'topaz-electrical-us',
        getContentDetails: jasmine.createSpy('getContentDetails').and.returnValue(of(contentItem)),
      };

      Guid.create = jasmine.createSpy('create').and.returnValue('1');
      const mockCreationConfig: EstimateLineItemCreationConfig = {
        itemId: '1',
        estimateId: '1',
        contentProvider: contentProvider,
      };

      const subject: EstimateLineItemService = TestBed.inject(EstimateLineItemService);
      let estimateLineItem: EstimateLineItem;
      subject.getContentItemDetails(mockCreationConfig).subscribe((result) => {
        estimateLineItem = result;
      });

      const expectedEstimateLineItem: EstimateLineItem = <any>{
        id: '1',
        itemId: 'itemId',
        itemDescription: 'itemDescription',
        catalog: Catalog.TopazNaElectrical,
        drawingId: null,
        drawingName: null,
        estimateId: '1',
      };

      expect(estimateLineItem).toEqual(jasmine.objectContaining(expectedEstimateLineItem));
      expect(mockCreationConfig.contentProvider.getContentDetails).toHaveBeenCalledWith(mockCreationConfig.itemId);
    });
  });
});
