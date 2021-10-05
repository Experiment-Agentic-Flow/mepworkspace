import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { Guid } from 'guid-typescript';
import { EMPTY, of } from 'rxjs';
import { EstimateTakeoffConfig } from '../config/estimate-takeoff.config';
import { EstimateLineItemService } from './estimate-line-item.service';
import { EstimateTakeoffFacade } from '../+state/estimate-takeoff.facade';
import {
  Catalog,
  ContentItem,
  EstimateLineItem,
  ItemMeasureType,
  EstimateLineItemCreationConfig,
} from '@hcworkspace/data-models/estimate-models';
import { AuditTrailLoadService } from './audit-trail-load.service';
import { FilterOptions } from '../models/filter-options';
import * as $ from 'jquery';
import { RequestOptions } from '../models/request-options';
import * as AspNetData from 'devextreme-aspnet-data-nojquery';
import CustomStore from 'devextreme/data/custom_store';
import { TranslocoService, TranslocoTestingModule } from '@ngneat/transloco';
import { MockService } from 'ng-mocks';
import { ToastService } from '@hcworkspace/utils-common';

describe('EstimateLineItemService', () => {
  const config: EstimateTakeoffConfig = <any>{};
  const estimateTakeoffFacadeStub = MockService(EstimateTakeoffFacade);

  beforeEach(() => {
    const auditTrailLoadServiceStub: AuditTrailLoadService = <any>{
      getLoadFunction() {},
    };

    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule, TranslocoTestingModule],

      providers: [
        EstimateLineItemService,
        { provide: EstimateTakeoffConfig, useFactory: () => config },
        { provide: EstimateTakeoffFacade, useFactory: () => estimateTakeoffFacadeStub },
        { provide: AuditTrailLoadService, useFactory: () => auditTrailLoadServiceStub },
        { provide: ToastService, useFactory: () => MockService(ToastService) },
      ],
    });
  });

  it('should be created', () => {
    const service: EstimateLineItemService = TestBed.inject(EstimateLineItemService);
    expect(service).toBeTruthy();
  });

  describe('createEstimateLineItemFromCatalog', () => {
    it('should create an estimate line item from details retrieved from content provider', () => {
      const assemblyItem = <ContentItem>{
        itemId: 'itemId',
        itemDescription: 'itemDescription',
        catalog: Catalog.Assemblies,
        manufacturerName: 'manufacturerName',
        materialName: 'material',
        priceLaborUnit: 1,
        priceLaborUnitMeasure: 'M',
        size: 'size',
        unitPrice: 100,
        laborHours: 10,
        itemType: 'itemType',
        catalogNumber: 'catalogNumber',
        measureType: ItemMeasureType.Count,
        children: [
          <ContentItem>{
            itemId: 'child1',
            itemDescription: 'childDesc',
          },
        ],
      };

      const estimateTakeoffFacade = TestBed.inject(EstimateTakeoffFacade) as EstimateTakeoffFacade;
      estimateTakeoffFacade.setSelectedLineItem = jasmine.createSpy('setSelectedLineItem');
      estimateTakeoffFacade.clearSelectedLineItem = () => {};
      estimateTakeoffFacade.setAvailableLineItemSizes = () => {};

      const contentProvider = <any>{
        providerKey: 'assemblies',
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
      subject.createEstimateLineItemFromCatalog(mockCreationConfig);

      const mappedEstimateItem: EstimateLineItem = <EstimateLineItem>{};
      Object.assign(mappedEstimateItem);

      expect(estimateTakeoffFacade.setSelectedLineItem).toHaveBeenCalledWith(
        jasmine.objectContaining({
          id: '1',
          itemId: 'itemId',
          itemDescription: 'itemDescription',
          catalog: 'Assemblies',
          quantity: 0,
          drawingId: null,
        })
      );
    });

    it('should create an estimate line item from details with drawingId retrieved from content provider', () => {
      const assemblyItem = <ContentItem>{
        itemId: 'itemId',
        itemDescription: 'itemDescription',
        catalog: Catalog.Assemblies,
        manufacturerName: 'manufacturerName',
        materialName: 'material',
        priceLaborUnit: 1,
        priceLaborUnitMeasure: 'M',
        size: 'size',
        unitPrice: 100,
        laborHours: 10,
        itemType: 'itemType',
        catalogNumber: 'catalogNumber',
        measureType: ItemMeasureType.Count,
        children: [
          <ContentItem>{
            itemId: 'child1',
            itemDescription: 'childDesc',
          },
        ],
      };

      const estimateTakeoffFacade = TestBed.inject(EstimateTakeoffFacade) as EstimateTakeoffFacade;
      estimateTakeoffFacade.setSelectedLineItem = jasmine.createSpy('setSelectedLineItem');
      estimateTakeoffFacade.clearSelectedLineItem = () => {};
      estimateTakeoffFacade.setAvailableLineItemSizes = () => {};

      const contentProvider = <any>{
        providerKey: 'assemblies',
        getContentDetails() {
          return of(assemblyItem);
        },
      };

      Guid.create = jasmine.createSpy('create').and.returnValue('1');
      const mockCreationConfig: EstimateLineItemCreationConfig = {
        itemId: '1',
        estimateId: '1',
        contentProvider: contentProvider,
        drawingId: 'drawingId',
        drawingName: 'drawingName',
      };

      const subject: EstimateLineItemService = TestBed.inject(EstimateLineItemService);
      const mockDrawingId = 'drawingId';
      subject.createEstimateLineItemFromCatalog(mockCreationConfig);

      const mappedEstimateItem: EstimateLineItem = <EstimateLineItem>{};
      Object.assign(mappedEstimateItem);

      expect(estimateTakeoffFacade.setSelectedLineItem).toHaveBeenCalledWith(
        jasmine.objectContaining({
          drawingId: mockDrawingId,
        })
      );
    });

    it('should create an estimate line item with an empty priceLaborUnit display value when the priceLaborUnit is not specified', () => {
      const assemblyItem = <ContentItem>{
        itemId: 'assembly-id',
        priceLaborUnit: 0,
      };

      const estimateTakeoffFacade = TestBed.inject(EstimateTakeoffFacade) as EstimateTakeoffFacade;
      estimateTakeoffFacade.setSelectedLineItem = jasmine.createSpy('setSelectedLineItem');
      estimateTakeoffFacade.clearSelectedLineItem = () => {};
      estimateTakeoffFacade.setAvailableLineItemSizes = () => {};

      const contentProvider = <any>{
        providerKey: 'assemblies',
        getContentDetails() {
          return of(assemblyItem);
        },
      };

      const mockCreationConfig: EstimateLineItemCreationConfig = {
        itemId: '1',
        estimateId: '1',
        contentProvider: contentProvider,
        drawingId: 'drawingId',
        drawingName: 'drawingName',
      };

      Guid.create = jasmine.createSpy('create').and.returnValue('1');
      const subject: EstimateLineItemService = TestBed.inject(EstimateLineItemService);
      subject.createEstimateLineItemFromCatalog(mockCreationConfig);

      expect(estimateTakeoffFacade.setSelectedLineItem).toHaveBeenCalledWith(
        jasmine.objectContaining({
          priceLaborUnitDisplayValue: '',
        })
      );
    });

    it('should create an estimate line item as an assembly when the content contains children', () => {
      const assemblyItem = <ContentItem>{
        itemId: 'assembly-id',
        children: [
          <ContentItem>{
            itemId: 'component-id',
            itemDescription: 'component-description',
          },
        ],
      };

      const estimateTakeoffFacade = TestBed.inject(EstimateTakeoffFacade) as EstimateTakeoffFacade;
      estimateTakeoffFacade.setSelectedLineItem = jasmine.createSpy('setSelectedLineItem');
      estimateTakeoffFacade.clearSelectedLineItem = () => {};
      estimateTakeoffFacade.setAvailableLineItemSizes = () => {};

      const contentProvider = <any>{
        providerKey: 'assemblies',
        getContentDetails() {
          return of(assemblyItem);
        },
      };
      const mockCreationConfig: EstimateLineItemCreationConfig = {
        itemId: '1',
        estimateId: '1',
        contentProvider: contentProvider,
      };

      const subject: EstimateLineItemService = TestBed.inject(EstimateLineItemService);
      subject.createEstimateLineItemFromCatalog(mockCreationConfig);

      expect(estimateTakeoffFacade.setSelectedLineItem).toHaveBeenCalledWith(
        jasmine.objectContaining({
          isAssembly: true,
        })
      );
    });

    it('should clear the existing estimate line item', () => {
      const estimateTakeoffFacade = TestBed.inject(EstimateTakeoffFacade);
      estimateTakeoffFacade.setSelectedLineItem = () => {};
      estimateTakeoffFacade.clearSelectedLineItem = jasmine.createSpy('clearSelectedLineItem');
      estimateTakeoffFacade.setAvailableLineItemSizes = () => {};

      const contentProvider = <any>{
        getContentDetails() {
          return EMPTY;
        },
      };
      const mockCreationConfig: EstimateLineItemCreationConfig = {
        itemId: '1',
        estimateId: '1',
        contentProvider: contentProvider,
      };

      const service: EstimateLineItemService = TestBed.inject(EstimateLineItemService);
      service.createEstimateLineItemFromCatalog(mockCreationConfig);

      expect(estimateTakeoffFacade.clearSelectedLineItem).toHaveBeenCalled();
    });

    it('should create an estimate line item with the quantity from the content item if one is set display value when the priceLaborUnit is not specified', () => {
      const assemblyItem = <ContentItem>{
        itemId: 'assembly-id',
        quantity: 4541,
      };

      const estimateTakeoffFacade = TestBed.inject(EstimateTakeoffFacade) as EstimateTakeoffFacade;
      estimateTakeoffFacade.clearSelectedLineItem = () => {};
      estimateTakeoffFacade.setSelectedLineItem = jasmine.createSpy('setSelectedLineItem');
      estimateTakeoffFacade.setAvailableLineItemSizes = () => {};

      const contentProvider = <any>{
        providerKey: 'assemblies',
        getContentDetails() {
          return of(assemblyItem);
        },
      };
      const mockCreationConfig: EstimateLineItemCreationConfig = {
        itemId: 'itemId',
        estimateId: 'estimateId',
        contentProvider: contentProvider,
      };

      const subject: EstimateLineItemService = TestBed.inject(EstimateLineItemService);
      subject.createEstimateLineItemFromCatalog(mockCreationConfig);

      expect(estimateTakeoffFacade.setSelectedLineItem).toHaveBeenCalledWith(
        jasmine.objectContaining({
          quantity: 4541,
        })
      );
    });

    it('should create an estimate line item wth the drawing id set if passed in', () => {
      const assemblyItem = <ContentItem>{
        itemId: 'assembly-id',
        quantity: 4541,
      };

      const estimateTakeoffFacade = TestBed.inject(EstimateTakeoffFacade) as EstimateTakeoffFacade;
      estimateTakeoffFacade.setSelectedLineItem = jasmine.createSpy('setSelectedLineItem');
      estimateTakeoffFacade.setAvailableLineItemSizes = () => {};

      const contentProvider = <any>{
        providerKey: 'assemblies',
        getContentDetails() {
          return of(assemblyItem);
        },
      };
      const mockCreationConfig: EstimateLineItemCreationConfig = {
        itemId: '1',
        estimateId: '1',
        contentProvider: contentProvider,
        drawingId: 'draw123',
      };

      const subject: EstimateLineItemService = TestBed.inject(EstimateLineItemService);
      subject.createEstimateLineItemFromCatalog(mockCreationConfig);

      expect(estimateTakeoffFacade.setSelectedLineItem).toHaveBeenCalledWith(
        jasmine.objectContaining({
          drawingId: 'draw123',
        })
      );
    });

    it('should update the availble sizes for the selected line item', () => {
      const lineItem = <ContentItem>{
        availableSizes: [{ size: 'size', laborHours: 1, unitPrice: 2 }],
      };

      const estimateTakeoffFacade = TestBed.inject(EstimateTakeoffFacade) as EstimateTakeoffFacade;
      estimateTakeoffFacade.clearSelectedLineItem = () => {};
      estimateTakeoffFacade.setAvailableLineItemSizes = jasmine.createSpy('setAvailableLineItemSizes');

      const mockContentProvider = <any>{
        providerKey: 'dummy-provider',
        getContentDetails() {
          return of(lineItem);
        },
      };

      const mockCreationConfig: EstimateLineItemCreationConfig = {
        itemId: '1',
        estimateId: '1',
        contentProvider: mockContentProvider,
      };

      const subject: EstimateLineItemService = TestBed.inject(EstimateLineItemService);
      subject.createEstimateLineItemFromCatalog(mockCreationConfig);

      expect(estimateTakeoffFacade.setAvailableLineItemSizes).toHaveBeenCalledWith([
        { size: 'size', laborHours: 1, unitPrice: 2 },
      ]);
    });
  });

  it('should validate that an authorization token has been specified', () => {
    const estimateLineItemSummaryService = TestBed.inject(EstimateLineItemService);
    const getStore = (options: AspNetData.Options) => {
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
    const getStore = (options: AspNetData.Options) => {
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
    const result = service.getDataSourceConfiguration(null, requestOptions);

    expect(result).toBeDefined();
    expect(result.key()).toEqual('id');
    result.load().done((result) => expect(result[0].id).toEqual(123));
  });

  it('should append token on header before making request', () => {
    const getStore = (options: AspNetData.Options) => {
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
    const result = service.getDataSourceConfiguration(null, requestOptions);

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
      priceTotal: 0,
      priceLaborUnit: 100,
      priceLaborUnitDisplayValue: '100',
      sizeString: 'No Size',
      sizes: [],
      unitPrice: 123.89,
      quantity: 0,
      wbsMetadata: {},
      isAssembly: false,
    };

    const config: EstimateTakeoffConfig = TestBed.inject(EstimateTakeoffConfig);
    config.estimateLineItemURI = 'http://estimatelineitem.service';

    const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
    const subject: EstimateLineItemService = TestBed.inject(EstimateLineItemService);

    subject.createEstimateLineItem(estimateLineItem).subscribe();

    const request = httpTestingController.expectOne('http://estimatelineitem.service/estimatelineitem');
    expect(request.request.method).toEqual('POST');
  });

  it('should delete the EstimateLineItem', () => {
    const config: EstimateTakeoffConfig = TestBed.inject(EstimateTakeoffConfig);
    config.estimateLineItemURI = 'http://estimatelineitem.service';

    const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
    const subject: EstimateLineItemService = TestBed.inject(EstimateLineItemService);

    subject.deleteEstimateLineItem('123456').subscribe();

    const request = httpTestingController.expectOne('http://estimatelineitem.service/estimatelineitem/records');
    expect(request.request.method).toEqual('DELETE');
  });

  it('should update the EstimateLineItem Quantity', () => {
    const config: EstimateTakeoffConfig = TestBed.inject(EstimateTakeoffConfig);
    config.estimateLineItemURI = 'http://estimatelineitem.service';

    const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
    const subject: EstimateLineItemService = TestBed.inject(EstimateLineItemService);

    subject.updateEstimateLineItemQuantity('123456', 45.98).subscribe();

    const request = httpTestingController.expectOne('http://estimatelineitem.service/estimatelineitem/records');
    expect(request.request.method).toEqual('PUT');
    expect(request.request.body).toEqual(new FormData());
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
      priceTotal: 0,
      priceLaborUnit: 100,
      priceLaborUnitDisplayValue: '100',
      sizeString: 'No Size',
      sizes: [],
      unitPrice: 123.89,
      quantity: 0,
      wbsMetadata: {},
      isAssembly: false,
    };

    const config: EstimateTakeoffConfig = TestBed.inject(EstimateTakeoffConfig);
    config.estimateLineItemURI = 'http://estimatelineitem.service';

    const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
    const subject: EstimateLineItemService = TestBed.inject(EstimateLineItemService);

    subject.duplicateEstimateLineItem(estimateLineItem).subscribe();

    const request = httpTestingController.expectOne(
      'http://estimatelineitem.service/estimatelineitem/records/duplicate'
    );
    expect(request.request.method).toEqual('POST');
  });

  describe('reloadItems', () => {
    it('should call reload on the auditTrail Datasource if not null', () => {
      const service: EstimateLineItemService = TestBed.inject(EstimateLineItemService);
      service.auditTrailDataSource = <any>{
        reload() {},
      };

      const reloadSpy = spyOn(service.auditTrailDataSource, 'reload');

      service.reloadItems();

      expect(reloadSpy).toHaveBeenCalled();
    });

    it('should not call reload on the auditTrail Datasource if falsy', () => {
      const service: EstimateLineItemService = TestBed.inject(EstimateLineItemService);
      service.auditTrailDataSource = <any>{
        reload() {},
      };
      const reloadSpy = spyOn(service.auditTrailDataSource, 'reload');

      service.auditTrailDataSource = null;
      service.reloadItems();

      expect(reloadSpy).not.toHaveBeenCalled();
    });
  });

  it('should update the EstimateLineItem when the scale is changed', () => {
    const mockDrawingId = 'mock-drawing-id';
    const mockScaleMultiplier = 10;

    const config: EstimateTakeoffConfig = TestBed.inject(EstimateTakeoffConfig);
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
      const config: EstimateTakeoffConfig = TestBed.inject(EstimateTakeoffConfig);
      config.estimateLineItemURI = 'http://estimatelineitem.service';

      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
      const subject: EstimateLineItemService = TestBed.inject(EstimateLineItemService);

      let emittedResult = null;
      subject
        .customItemExists('item-id', 'estimate-id', 'item-description')
        .subscribe((result) => (emittedResult = result));

      const expectedUrl =
        config.estimateLineItemURI +
        '/customlineitem/records/exists?itemId=item-id&estimateId=estimate-id&itemDescription=item-description';

      const request = httpTestingController.expectOne(expectedUrl);
      expect(request.request.method).toEqual('GET');
      request.flush('true');
      expect(emittedResult).toBeTruthy();
    });
  });

  describe('assemblyItemExists', () => {
    it('should check for duplicate assembly item description', () => {
      const config: EstimateTakeoffConfig = TestBed.inject(EstimateTakeoffConfig);
      config.estimateLineItemURI = 'http://estimatelineitem.service';

      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
      const subject: EstimateLineItemService = TestBed.inject(EstimateLineItemService);

      let emittedResult = null;
      subject
        .assemblyItemExists('estimate-id', 'item-description')
        .subscribe((result) => (emittedResult = result));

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
      const config: EstimateTakeoffConfig = TestBed.inject(EstimateTakeoffConfig);
      config.estimateLineItemURI = 'http://estimatelineitem.service';

      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
      const subject: EstimateLineItemService = TestBed.inject(EstimateLineItemService);

      const estimateLineItem: EstimateLineItem = <any>{
        children: [
          { discountMultiplier: 1, quantity: 2, unitPrice: 3, priceLaborUnit: 4, laborTotal: 5 },
          { discountMultiplier: 6, quantity: 7, unitPrice: 8, priceLaborUnit: 9, laborTotal: 10 },
        ],
      };
      subject.calculateAssemblyPriceLabor(3, estimateLineItem).subscribe();

      const request = httpTestingController.expectOne(
        'http://estimatelineitem.service/estimatelineitem/records/calculate-assembly-pricelabor'
      );
      expect(request.request.method).toEqual('POST');
    });

    it('should return the calculated price/labor information for the specified assembly line item', () => {
      const config: EstimateTakeoffConfig = TestBed.inject(EstimateTakeoffConfig);
      config.estimateLineItemURI = 'http://estimatelineitem.service';

      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
      const subject: EstimateLineItemService = TestBed.inject(EstimateLineItemService);

      const estimateLineItem: EstimateLineItem = <any>{
        children: [
          { discountMultiplier: 1, quantity: 2, unitPrice: 3, priceLaborUnit: 4, laborTotal: 5 },
          { discountMultiplier: 6, quantity: 7, unitPrice: 8, priceLaborUnit: 9, laborTotal: 10 },
        ],
      };
      let resultResponse: any;
      subject.calculateAssemblyPriceLabor(3, estimateLineItem).subscribe((result) => (resultResponse = result));

      const request = httpTestingController.expectOne(
        'http://estimatelineitem.service/estimatelineitem/records/calculate-assembly-pricelabor'
      );
      const expectedResult = <any>{};
      request.flush(expectedResult);

      expect(resultResponse).toBeDefined();
    });
  });

  it('should load custom items with appropriate url', () => {
    const config: EstimateTakeoffConfig = TestBed.inject(EstimateTakeoffConfig);
    config.estimateLineItemURI = 'http://estimatelineitem.service';
    const getStore = (options: AspNetData.Options) => {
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
      `${config.estimateLineItemURI}/estimatelineitem/records/custom-items`
    );
  });

  it('should notify with an update failed message for update request failure', () => {
    const translocoService = TestBed.inject(TranslocoService);
    const toastService = TestBed.inject(ToastService);
    const config: EstimateTakeoffConfig = TestBed.inject(EstimateTakeoffConfig);
    config.estimateLineItemURI = 'http://estimatelineitem.service';

    spyOn(toastService, 'error');
    translocoService.translate = jasmine
      .createSpy('translate')
      .withArgs('estimateTakeoff.changeNotSavedMessage')
      .and.returnValue('changeNotSavedMessage');

    const getMockStore = (options: AspNetData.Options) => {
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
    const config: EstimateTakeoffConfig = TestBed.inject(EstimateTakeoffConfig);
    config.estimateLineItemURI = 'http://estimatelineitem.service';

    spyOn(toastService, 'error');

    const getMockStore = (options: AspNetData.Options) => {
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
  });

  describe('getAssemblyContents', () => {
    it('should get list of contents of the estimate assembly line item', () => {
      const config: EstimateTakeoffConfig = TestBed.inject(EstimateTakeoffConfig);
      config.estimateLineItemURI = 'http://estimatelineitem.service';

      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
      const subject: EstimateLineItemService = TestBed.inject(EstimateLineItemService);

      let emittedResult = null;
      subject.getAssemblyContents('estimate-id', 'item-id').subscribe((result) => (emittedResult = result));

      const expectedUrl =
        config.estimateLineItemURI +
        '/estimatelineitem/records/get-assembly-contents?estimateId=estimate-id&assemblyLineItemId=item-id';

      const request = httpTestingController.expectOne(expectedUrl);
      expect(request.request.method).toEqual('GET');
      request.flush([]);
      expect(emittedResult).toBeTruthy();
    });
  });
});
