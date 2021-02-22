import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { EMPTY, of } from 'rxjs';
import { using } from 'jasmine-test-cases';
import { EstimateTakeoffConfig } from '../config/estimate-takeoff.config';
import { EstimateLineItemService } from './estimate-line-item.service';
import { LuckinsSearchService } from '@hcworkspace/shared/content-providers/luckins/data-access';
import { TopazSearchService } from '@hcworkspace/shared/content-providers/topaz/data-access';
import { ItemLibrarySearchService } from '@hcworkspace/hcui/content-providers/item-library/data-access';
import { EstimateTakeoffFacade } from '../+state/estimate-takeoff.facade';
import { Catalog, ContentItem, EstimateLineItem } from '@hcworkspace/data-models/estimate-models';
import { AuditTrailLoadService } from './audit-trail-load.service';
import { FilterOptions } from '../models/filter-options';
import * as $ from 'jquery';
import { LogsFacade } from '@hcworkspace/logger';
import DataSource from 'devextreme/data/data_source';

describe('EstimateLineItemService', () => {
  const topazItem = {
    itemType: 'itemType',
    size: 'No Size',
    measureType: 'Length',
    trimbleLabor: '100.90',
    usPrice: 123.89,
    pricePerUnit: '100',
    manufacturerId: ' ',
    manufacturerName: 'test manufacturer',
    fittingUnitsName: ' ',
    installType: ' ',
    longDescription: 'Test description',
    materialName: ' ',
    fittingEntryID: '12345',
    fittingIDNumber: ' ',
    productLine: ' ',
    productLineId: ' ',
    product: 'Test Type',
    base64Image: ' ',
    textMatchScore: 1,
    componentGroup: ' ',
    subProductName: ' ',
    usCatalogueNumber: '12345',
    canCatalogueNumber: '12345',
    laborUnit: '100',
    canPrice: 1,
    netPrice: 1,
    unitPrice: 1,
  };

  const config: EstimateTakeoffConfig = <any>{};
  const luckinsSearchServiceStub = {};
  const topazSearchServiceStub = {};
  const itemLibrarySearchServiceStub = {};
  const estimateTakeoffFacadeStub = {};

  const auditTrailLoadServiceStub: AuditTrailLoadService = <any>{
    getLoadFunction() {},
  };

  const logsFacadeStub: LogsFacade = <any>{
    saveLog: () => {},
  };

  beforeEach(() =>
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [
        EstimateLineItemService,
        { provide: EstimateTakeoffConfig, useFactory: () => config },
        { provide: LuckinsSearchService, useFactory: () => luckinsSearchServiceStub },
        { provide: TopazSearchService, useFactory: () => topazSearchServiceStub },
        { provide: ItemLibrarySearchService, useFactory: () => itemLibrarySearchServiceStub },
        { provide: EstimateTakeoffFacade, useFactory: () => estimateTakeoffFacadeStub },
        { provide: AuditTrailLoadService, useFactory: () => auditTrailLoadServiceStub },
        { provide: LogsFacade, useFactory: () => logsFacadeStub },
      ],
    })
  );

  it('should be created', () => {
    const service: EstimateLineItemService = TestBed.inject(EstimateLineItemService);
    expect(service).toBeTruthy();
  });

  it('createBuildingDataItem() should returned undefined until functioanlity is implented', () => {
    const estimateTakeoffFacade = TestBed.inject(EstimateTakeoffFacade) as EstimateTakeoffFacade;
    estimateTakeoffFacade.setSelectedEstimateLineItem = jasmine.createSpy('setSelectedEstimateLineItem');

    const subject: EstimateLineItemService = TestBed.inject(EstimateLineItemService);
    subject.createEstimateLineItemFromCatalog(
      '1',
      '1',
      <any>{ providerKey: 'building-data' },
    );

    expect(estimateTakeoffFacade.setSelectedEstimateLineItem).toHaveBeenCalledTimes(0);
  });

  it('createLuckinsItemWithPrice() should returned an estimate line item with updated price', () => {
    const item: EstimateLineItem = {
      id: '',
      catalog: Catalog.Luckins,
      catalogNumber: 'cat-number',
      discountMultiplier: 1,
      estimateId: '1',
      itemId: '1',
      itemDescription: 'luckins-item-description',
      itemType: 'item-code',
      labor: 1,
      laborTotal: 0,
      manufacturer: 'test manufacturer',
      material: 'materialName',
      netPrice: 0,
      priceTotal: 0,
      priceLaborUnit: 1,
      priceLaborUnitDisplayValue: '1 M',
      sizeString: 'size',
      sizes: [],
      unitPrice: 0,
      quantity: 0,
      wbsMetadata: null,
    };

    const priceViewModel = {
      tsiItemCode: 'item-code',
      price: 10,
      labor: 10,
      itemSize: 'size',
    };

    const luckinsSearchService = TestBed.inject(LuckinsSearchService);
    luckinsSearchService.getItemPrice = () => of(priceViewModel);

    const subject: EstimateLineItemService = TestBed.inject(EstimateLineItemService);
    const emits = [];
    subject.createLuckinsItemWithPrice(item).subscribe((result) => emits.push(result));

    expect(emits[0]).toEqual({ ...item, unitPrice: 10 });
  });

  it('should create an estimate line item with details from item library when the item orignates from "item-library" catalog', () => {
    const itemfromProvider = <any>{
      id: 'test',
      catalogNumber: 'testCatalog',
      manufacturer: 'test manufacturer',
      description: 'Test description',
      sizeString: 'No Size',
      quantityIs: 1,
      pricePer: '100',
      price: '123.89',
      labor: 'test labor',
      itemType: 'Test Type',
      material: 'copper',
    };

    const estimateTakeoffFacade = TestBed.inject(EstimateTakeoffFacade) as EstimateTakeoffFacade;
    estimateTakeoffFacade.setSelectedEstimateLineItem = jasmine.createSpy('setSelectedEstimateLineItem');

    const itemLibrarySearchService = TestBed.inject(ItemLibrarySearchService);
    itemLibrarySearchService.getItemDetails = () => of(itemfromProvider);

    const subject: EstimateLineItemService = TestBed.inject(EstimateLineItemService);
    subject.createEstimateLineItemFromCatalog(
      '1',
      '1',
      <any>{ providerKey: 'item-library' }
    );

    expect(estimateTakeoffFacade.setSelectedEstimateLineItem).toHaveBeenCalledWith({
      id: null,
      catalog: 'Custom',
      catalogNumber: 'testCatalog',
      discountMultiplier: 1,
      estimateId: '1',
      itemId: '1',
      itemDescription: 'Test description',
      itemType: 'Test Type',
      labor: 'test labor',
      laborTotal: 0,
      manufacturer: 'test manufacturer',
      material: 'copper',
      netPrice: 0,
      priceTotal: 0,
      priceLaborUnit: 100,
      priceLaborUnitDisplayValue: '100',
      sizeString: 'No Size',
      sizes: [],
      unitPrice: '123.89',
      quantity: 0,
    });
  });

  using
    .cases('luckins-uk', 'luckins-igh')
    .it(
      'should create an estimate line item with details from Luckins without the price when the item orignates from "luckins-uk" or "luckins-igh" catalog',
      (provider) => {
        const luckinsItem = {
          tsiItemCode: 'item-code',
          basicDetails: {
            shortDescription: 'luckins-item-description',
            catalogueNumber: 'cat-number',
            product: 'product-info',
            brandName: 'brandName',
            otherDesc: 'otherDesc',
            dimensions: 'dimensions',
            luckinsLiveDescription: 'luckinsLiveDescription',
            installationTime: 1,
            sortkey: 'sortkey',
            status: 'status',
            supplierDiscountCode: 'supplierDiscountCode',
          },
          componentGroup: 'componentGroup',
          fittingUnitsName: 'fittingUnitsName',
          installType: 'installType',
          materialName: 'materialName',
          materialSchedule: 'materialSchedule',
          subProductName: 'subProductName',
          sizesString: ['size'],
          supplierDetails: undefined,
          attributes: undefined,
          sizes: [
            {
              priceQuantity: 100,
              priceUnit: 'M',
              nominalSize: 'nominalSize',
              nominalSizeDN: 'nominalSizeDN',
              orderNumber: 'orderNumber',
              weightImperial: null,
              weightMetric: null,
              decimalSizes: null,
              sizeID: null,
              stdLaborID: null,
              stdLaborHours: null,
              decSizes: undefined,
            },
          ],
          manufacturerName: 'test manufacturer',
        };

        const expectedEstimateLineItem = {
          id: null,
          catalog: 'Luckins',
          catalogNumber: 'cat-number',
          discountMultiplier: 1,
          estimateId: '1',
          itemId: '1',
          itemDescription: 'luckins-item-description',
          itemType: 'item-code',
          labor: 1,
          laborTotal: 0,
          manufacturer: 'test manufacturer',
          material: 'materialName',
          netPrice: 0,
          priceTotal: 0,
          priceLaborUnit: 100,
          priceLaborUnitDisplayValue: '100 M',
          sizeString: 'size',
          sizes: [],
          unitPrice: 0,
          quantity: 0,
        };

        const estimateTakeoffFacade = TestBed.inject(EstimateTakeoffFacade) as EstimateTakeoffFacade;
        estimateTakeoffFacade.fetchLuckinsItemPrice = jasmine.createSpy('fetchLuckinsItemPrice');

        const luckinsSearchService = TestBed.inject(LuckinsSearchService);
        luckinsSearchService.getItemDetails = () => of(luckinsItem);

        const subject: EstimateLineItemService = TestBed.inject(EstimateLineItemService);
        subject.createEstimateLineItemFromCatalog(
          '1',
          '1',
          <any>{ providerKey: provider }
        );

        expect(estimateTakeoffFacade.fetchLuckinsItemPrice).toHaveBeenCalledWith(expectedEstimateLineItem);

        //check if no size is present
        luckinsSearchService.getItemDetails = () => of({ ...luckinsItem, sizes: [] });
        subject.createEstimateLineItemFromCatalog(
          '1',
          '1',
          <any>{ providerKey: provider }
        );
        expect(estimateTakeoffFacade.fetchLuckinsItemPrice).toHaveBeenCalledWith({
          ...expectedEstimateLineItem,
        });
      }
    );

  using
    .cases('topaz-electrical-us', 'topaz-electrical-ca')
    .it(
      'should create an estimate line item with details from Topaz when the item orignates from "topaz-electrical-us" or "topaz-electrical-ca" catalog',
      (provider) => {
        const estimateTakeoffFacade = TestBed.inject(EstimateTakeoffFacade) as EstimateTakeoffFacade;
        estimateTakeoffFacade.setSelectedEstimateLineItem = jasmine.createSpy('setSelectedEstimateLineItem');

        const topazSearchService = TestBed.inject(TopazSearchService);
        topazSearchService.getItemDetails = () => of(topazItem);

        const subject: EstimateLineItemService = TestBed.inject(EstimateLineItemService);
        subject.createEstimateLineItemFromCatalog(
          '1',
          '1',
          <any>{ providerKey: provider }
        );

        expect(estimateTakeoffFacade.setSelectedEstimateLineItem).toHaveBeenCalledWith({
          id: null,
          catalog: 'Topaz',
          catalogNumber: '12345',
          discountMultiplier: 1,
          estimateId: '1',
          itemId: '1',
          itemDescription: 'Test description',
          itemType: 'itemType',
          labor: 100.9,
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
        });
      }
    );

  using
    .cases('topaz-electrical-us', 'topaz-electrical-ca')
    .it(
      'should create an estimate line item with details from Topaz and without labor if not coverable when the item orignates from "topaz-electrical-us" or "topaz-electrical-ca" catalog',
      (provider) => {
        const topazItemWithoutLabor = { ...topazItem, trimbleLabor: 'NaN' };
        const estimateTakeoffFacade = TestBed.inject(EstimateTakeoffFacade) as EstimateTakeoffFacade;
        estimateTakeoffFacade.setSelectedEstimateLineItem = jasmine.createSpy('setSelectedEstimateLineItem');

        const topazSearchService = TestBed.inject(TopazSearchService);
        topazSearchService.getItemDetails = () => of(topazItemWithoutLabor);

        const subject: EstimateLineItemService = TestBed.inject(EstimateLineItemService);
        subject.createEstimateLineItemFromCatalog(
          '1',
          '1',
          <any>{ providerKey: provider }
        );

        expect(estimateTakeoffFacade.setSelectedEstimateLineItem).toHaveBeenCalledWith({
          id: null,
          catalog: 'Topaz',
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
        });
      }
    );

  it('should create an estimate line item with selected assembly details', () => {
    const assemblyDetails = <ContentItem>{
      itemId: 'itemId',
      itemDescription: 'itemDescription',
      catalog: Catalog.Assemblies,
      manufacturerName: 'manufacturerName',
      materialName: 'material',
      priceLaborUnit: 1,
      priceLaborUnitMeasure: '1',
      size: 'size',
      unitPrice: 100,
      laborHours: 10,
      itemType: 'itemType',
    };

    const estimateTakeoffFacade = TestBed.inject(EstimateTakeoffFacade) as EstimateTakeoffFacade;
    estimateTakeoffFacade.setSelectedEstimateLineItem = jasmine.createSpy('setSelectedEstimateLineItem');

    const contentProvider = <any>{
      providerKey: 'assemblies',
      getContentDetails() {
        return of(assemblyDetails);
      },
    };

    const subject: EstimateLineItemService = TestBed.inject(EstimateLineItemService);
    subject.createEstimateLineItemFromCatalog('1', '1', contentProvider);

    expect(estimateTakeoffFacade.setSelectedEstimateLineItem).toHaveBeenCalledWith({
      id: undefined,
      catalog: Catalog.Assemblies,
      catalogNumber: undefined,
      discountMultiplier: 1,
      estimateId: '1',
      itemId: 'itemId',
      itemDescription: 'itemDescription',
      itemType: 'itemType',
      labor: 10,
      laborTotal: 0,
      manufacturer: 'manufacturerName',
      material: 'material',
      netPrice: 0,
      priceTotal: 0,
      priceLaborUnit: 1,
      priceLaborUnitDisplayValue: '1',
      sizeString: 'size',
      sizes: [],
      unitPrice: 100,
      quantity: 0,
      wbsMetadata: undefined
    });
  });

  it('loadItems should check the value of the data source', () => {
    const auditTrailLoadService = TestBed.inject(AuditTrailLoadService);

    spyOn(auditTrailLoadService, 'getLoadFunction').and.returnValue(() => {
      const deferred = $.Deferred();
      const _ = new Promise<any>((resolve, _) => resolve([{ id: 123, itemName: 'widget' }])).then((value) =>
        deferred.resolve(value)
      );

      return deferred.promise();
    });

    const filterOptions: FilterOptions = {
      catalog: 'testCatalog',
      estimateId: 'testEstimateId',
    };

    const service: EstimateLineItemService = TestBed.inject(EstimateLineItemService);
    const result = service.loadItems(null, 'test', filterOptions);

    expect(result).toBeDefined();
    expect(result.key()).toEqual('id');
    result.load().done((result) => expect(result[0].id).toEqual(123));
  });

  it('loadItems should set the filter with estimateId and catalog', () => {
    const auditTrailLoadService = TestBed.inject(AuditTrailLoadService);

    spyOn(auditTrailLoadService, 'getLoadFunction').and.returnValue(() => {
      const deferred = $.Deferred();
      const _ = new Promise<any>((resolve, _) => resolve([{ id: 123, itemName: 'widget' }])).then((value) =>
        deferred.resolve(value)
      );

      return deferred.promise();
    });

    const filterOptions: FilterOptions = {
      catalog: 'testCatalog',
      estimateId: 'testEstimateId',
    };

    const expectedFilterOptions = [
      ['estimateId', '=', filterOptions.estimateId],
      ['catalog', '=', filterOptions.catalog],
    ];

    const service: EstimateLineItemService = TestBed.inject(EstimateLineItemService);
    const result = service.loadItems(null, 'test', filterOptions);

    expect(result).toBeDefined();
    expect(result.filter()).toEqual(expectedFilterOptions);
  });

  it('loadItems should set the filter only with estimateId when catalog is undefined', () => {
    const auditTrailLoadService = TestBed.inject(AuditTrailLoadService);

    spyOn(auditTrailLoadService, 'getLoadFunction').and.returnValue(() => {
      const deferred = $.Deferred();
      const _ = new Promise<any>((resolve, _) => resolve([{ id: 123, itemName: 'widget' }])).then((value) =>
        deferred.resolve(value)
      );

      return deferred.promise();
    });

    const filterOptions: FilterOptions = {
      catalog: undefined,
      estimateId: 'testEstimateId',
    };

    const expectedFilterOptions = [['estimateId', '=', filterOptions.estimateId]];

    const service: EstimateLineItemService = TestBed.inject(EstimateLineItemService);
    const result = service.loadItems(null, 'test', filterOptions);

    expect(result).toBeDefined();
    expect(result.filter()).toEqual(expectedFilterOptions);
  });

  it('loadItems should call the errorHandler when an error happens', async () => {
    const auditTrailLoadService = TestBed.inject(AuditTrailLoadService);

    spyOn(auditTrailLoadService, 'getLoadFunction').and.returnValue(() => {
      const deferred = $.Deferred();
      const _ = new Promise<any>((resolve, _) => resolve([{ id: 123, itemName: 'widget' }])).then((value) =>
        deferred.resolve(value)
      );

      return deferred.promise();
    });

    const logsFacade = TestBed.inject(LogsFacade);
    const logsFacadeSpy = spyOn(logsFacade, 'saveLog');

    const filterOptions: FilterOptions = {
      estimateId: 'testEstimateId',
      catalog: '123',
    };

    const service: EstimateLineItemService = TestBed.inject(EstimateLineItemService);
    const spinnerSpy = spyOn(service, 'updateCustomItemSpinnerSource');
    const submittedSpy = spyOn(service, 'updateCustomItemSubmittedSource');

    const resultDataSource: DataSource = service.loadItems(null, 'test', filterOptions);

    try {
      //trigger one insert call, so the beforeSend() method is also called
      await resultDataSource
        .store()
        .insert(null)
        .then(function (value) {
          expect(value).toBeDefined();
        });
    } catch (error) {
      expect(logsFacadeSpy).toHaveBeenCalledTimes(1);
      expect(spinnerSpy).toHaveBeenCalledWith(false);
      expect(submittedSpy).toHaveBeenCalledWith(false);
    } finally {
      expect(resultDataSource).toBeDefined();
    }
  });

  it('loadItems should call mapWbsTags() on postProcess', () => {
    const auditTrailLoadService = TestBed.inject(AuditTrailLoadService);
    const wbsTags = <any>{
      key: 'mepwbsbase1234',
      value: 'Level 1',
    };

    spyOn(auditTrailLoadService, 'getLoadFunction').and.returnValue(() => {
      const deferred = $.Deferred();
      const _ = new Promise<any>((resolve, _) =>
        resolve([{ id: 123, itemName: 'widget', mepwbsbase1234: wbsTags.value }])
      ).then((value) => deferred.resolve(value));

      return deferred.promise();
    });

    const filterOptions: FilterOptions = {
      catalog: 'testCatalog',
      estimateId: 'testEstimateId',
    };

    const service: EstimateLineItemService = TestBed.inject(EstimateLineItemService);
    const result = service.loadItems(<any>{}, 'test', filterOptions);

    expect(result).toBeDefined();
    expect(result.key()).toEqual('id');
    result.load().done((result) => {
      expect(result[0].mepWbsTags[wbsTags.key]).toEqual(wbsTags.value);
    });
  });

  describe('updateCustomItemSubmittedSource', () => {
    it('should update isCustomItemSubmitted$', () => {
      const service: EstimateLineItemService = TestBed.inject(EstimateLineItemService);

      const expected = true;
      service.updateCustomItemSubmittedSource(expected);

      const emits = [];
      service.isCustomItemSubmitted$.subscribe((result) => emits.push(result));
      expect(emits[0]).toEqual(expected);
    });
  });

  describe('updateCustomItemSpinnerSource', () => {
    it('should update isCustomItemSpinnerVisible$', () => {
      const service: EstimateLineItemService = TestBed.inject(EstimateLineItemService);

      const expected = true;
      service.updateCustomItemSpinnerSource(expected);

      const emits = [];
      service.isCustomItemSpinnerVisible$.subscribe((result) => emits.push(result));
      expect(emits[0]).toEqual(expected);
    });
  });

  fit('should save the EstimateLineItem', () => {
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
    };

    const config: EstimateTakeoffConfig = TestBed.inject(EstimateTakeoffConfig);
    config.estimateLineItemURI = 'http://estimatelineitem.service';

    const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
    const subject: EstimateLineItemService = TestBed.inject(EstimateLineItemService);

    subject.createEstimateLineItem(estimateLineItem).subscribe();

    const request = httpTestingController.expectOne('http://estimatelineitem.service/estimatelineitem');
    expect(request.request.method).toEqual('POST');
  });
});
