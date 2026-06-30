import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import {
  AssemblyCategory,
  AssemblyType,
  CalculationBaseType,
  Catalog,
  ItemMeasureType,
} from '@hcworkspace/data-models/estimate-models';
import { EstimateItemUpdateNotificationsService } from '@hcworkspace/hcui/takeoff/core/data-access';
import { AssemblyView } from '@hcworkspace/hcui/takeoff/assemblies/model';
import { ESTIMATE_LINE_ITEM_BASE_URI } from '@hcworkspace/hcui/takeoff/tokens';
import { WbsUpdate, WbsUpdateAction } from '@hcworkspace/hcui/wbs/model';
import { AuthenticateApi } from '@hcworkspace/shared-platform-mep-authenticate-api';
import { ToastService } from '@hcworkspace/shared/legacy/utils-common';
import { spyOnAllFunctions } from '@hcworkspace/shared/testing/utilities/test-helper';
import { CreateComponentLineItemRequest, EstimateLineItem, Origin } from '@hcworkspace/takeoff/estimate/model';
import { EstimateLineItemMapper } from '@hcworkspace/takeoff/estimate/util';
import { TranslocoService, TranslocoTestingModule } from '@jsverse/transloco';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import * as AspNetData from 'devextreme-aspnet-data-nojquery';
import CustomStore from 'devextreme/data/custom_store';
import { MockService } from 'ng-mocks';
import { of } from 'rxjs';
import { EstimateTakeoffFacade } from '../+state/estimate-takeoff.facade';
import { EstimateLineItemService } from './estimate-line-item.service';
import DataSource from 'devextreme/data/data_source';
import { auditTrailLoadedSuccess } from '../+state/estimate-takeoff.actions';

describe('EstimateLineItemService', () => {
  const accessTokenValue = 'accessToken';
  let authenticateApi: AuthenticateApi;
  let estimateItemUpdateNotificationsService: EstimateItemUpdateNotificationsService;
  beforeEach(() => {
    const estimateTakeoffFacadeStub = MockService(EstimateTakeoffFacade);

    authenticateApi = MockService(AuthenticateApi, {
      accessToken$: of(accessTokenValue),
    });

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
        { provide: ToastService, useFactory: () => MockService(ToastService) },
        provideMockStore(),
        { provide: AuthenticateApi, useValue: authenticateApi },
        { provide: EstimateLineItemMapper, useFactory: () => MockService(EstimateLineItemMapper) },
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

  it('createAssembly() should post the AssemblyLineItem', () => {
    const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
    const subject: EstimateLineItemService = TestBed.inject(EstimateLineItemService);

    const estimateId = 'estimate-55';
    const request = {
      estimateId,
      header: {
        id: 'header-55',
        description: 'Test Assembly',
        itemId: 'item-55',
        catalog: Catalog.Custom,
        assemblyCount: 1,
        assemblyLength: 10,
        assemblyType: AssemblyType.Count,
        assemblyCategory: AssemblyCategory.Assembly,
      },
      components: [
        {
          id: 'component-1',
          catalog: Catalog.Custom,
          catalogNumber: 'CAT-001',
          itemFrequency: 2,
          itemQuantity: 5,
          calculationBaseType: 'Length',
          itemDescription: 'Component 1',
          itemId: 'item-comp-1',
          itemType: 'Material',
          labor: 10,
          laborQuantity: 20,
          laborValues: { rate: 50 },
          manufacturer: 'Vendor A',
          measureType: ItemMeasureType.Length,
          priceQuantity: 1,
          sizeString: '10mm',
          unitPrice: 25,
          netPrice: 125,
          origin: Origin.Manual,
        },
        {
          id: 'component-2',
          catalog: Catalog.Custom,
          catalogNumber: 'CAT-002',
          itemFrequency: 1,
          itemQuantity: 3,
          calculationBaseType: 'Count',
          itemDescription: 'Component 2',
          itemId: 'item-comp-2',
          itemType: 'Fixture',
          labor: 5,
          laborQuantity: 10,
          laborValues: { rate: 30 },
          manufacturer: 'Vendor B',
          measureType: ItemMeasureType.Count,
          priceQuantity: 1,
          unitPrice: 50,
          netPrice: 150,
          origin: Origin.Manual,
        },
      ],
    };
    const result = [];
    subject.createAssembly(request as any).subscribe((value) => result.push(value));

    const estimateLineItemURI = TestBed.inject(ESTIMATE_LINE_ITEM_BASE_URI);
    const httpRequest = httpTestingController.expectOne(`${estimateLineItemURI}/v1/${estimateId}/assemblies/create`);
    expect(httpRequest.request.method).toEqual('POST');

    expect(httpRequest.request.body.header).toEqual(
      expect.objectContaining({
        id: request.header.id,
        description: request.header.description,
        itemId: request.header.itemId,
        catalog: request.header.catalog,
        assemblyType: AssemblyType.Count,
        assemblyCategory: AssemblyCategory.Assembly,
      })
    );
    expect(httpRequest.request.body.components).toHaveLength(2);
    expect(httpRequest.request.body.components[0]).toMatchObject({
      id: 'component-1',
      catalog: Catalog.Custom,
      itemDescription: 'Component 1',
      manufacturer: 'Vendor A',
    });

    const assemblyView: AssemblyView = {
      header: {
        id: request.header.id,
        estimateId,
        itemId: request.header.itemId,
        catalog: Catalog.Custom,
        itemDescription: request.header.description,
        assemblyType: AssemblyType.Count,
        assemblyCategory: AssemblyCategory.Assembly,
        measureType: ItemMeasureType.Count,
        count: 1,
        length: 10,
      },
      components: [
        {
          id: 'component-1',
          catalog: Catalog.Custom,
          catalogNumber: 'CAT-001',
          itemFrequency: 2,
          itemQuantity: 5,
          calculationBase: 'Length',
          itemDescription: 'Component 1',
          itemId: 'item-comp-1',
          itemType: 'Material',
          labor: 10,
          laborQuantity: 20,
          laborValues: { rate: 50 },
          manufacturer: 'Vendor A',
          measureType: ItemMeasureType.Length,
          priceQuantity: 1,
          quantity: 5,
          sizeString: '10mm',
          unitPrice: 25,
          netPrice: 125,
          discountMultiplier: 0.9,
        },
        {
          id: 'component-2',
          catalog: Catalog.Custom,
          catalogNumber: 'CAT-002',
          itemFrequency: 1,
          itemQuantity: 3,
          calculationBase: 'Count',
          itemDescription: 'Component 2',
          itemId: 'item-comp-2',
          itemType: 'Fixture',
          labor: 5,
          laborQuantity: 10,
          laborValues: { rate: 30 },
          manufacturer: 'Vendor B',
          measureType: ItemMeasureType.Count,
          priceQuantity: 1,
          quantity: 3,
          unitPrice: 50,
          netPrice: 150,
          discountMultiplier: 0.95,
        },
      ],
    };

    httpRequest.flush(assemblyView);
    expect(result[0]).toEqual(assemblyView);
    expect(result[0].header.assemblyType).toBe(AssemblyType.Count);
    expect(result[0].components).toHaveLength(2);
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

  it('should create component line item', () => {
    const estimateId = 'testEstimateId';
    const createLineItemRequest: CreateComponentLineItemRequest = {
      id: null,
      catalog: Catalog.Luckins,
      catalogNumber: '12345',
      discountMultiplier: 1,
      estimateId: estimateId,
      itemId: '1',
      itemDescription: 'Test description',
      itemType: 'itemType',
      labor: 0,
      manufacturer: 'test manufacturer',
      material: ' ',
      netPrice: 0,
      origin: Origin.Manual,
      priceQuantity: 1,
      laborQuantity: 1,
      sizeString: 'No Size',
      sizes: [],
      unitPrice: 123.89,
      quantity: 0,
      wbsMetadata: {},
      laborValues: {},
    };

    const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
    const subject: EstimateLineItemService = TestBed.inject(EstimateLineItemService);

    const results = [];
    subject.createComponentLineItem(createLineItemRequest).subscribe((eli) => {
      results.push(eli);
    });

    const estimateLineItemURI = TestBed.inject(ESTIMATE_LINE_ITEM_BASE_URI);
    const request = httpTestingController.expectOne(`${estimateLineItemURI}/v1/${estimateId}/components/create`);
    request.flush(createLineItemRequest);

    expect(results.length).toEqual(1);
    expect(results[0]).toEqual(createLineItemRequest);
    expect(request.request.method).toEqual('POST');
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
      workBreakdown5: 'workBreakdown5',
      workBreakdown6: 'workBreakdown6',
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
          workBreakdown5: estimateLineItem.workBreakdown5,
          workBreakdown6: estimateLineItem.workBreakdown6,
        },
      ],
      estimateId: '123',
    });
  });

  describe('replaceEstimateLineItem', () => {
    [true, false].forEach((isReplaceAllEnabled) =>
      it('should replace the EstimateLineItem', () => {
        const estimateId = 'estimateId';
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
          estimateLineItemId: '123456',
          existingItemId: '2',
          replacementComponent: selectedLineItem,
          existingItemSizeString: '2',
          isReplaceAllInstances: isReplaceAllEnabled,
        };

        const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
        const subject: EstimateLineItemService = TestBed.inject(EstimateLineItemService);

        subject.replaceEstimateLineItem(estimateId, requestData).subscribe();

        const estimateLineItemURI = TestBed.inject(ESTIMATE_LINE_ITEM_BASE_URI);
        const request = httpTestingController.expectOne(`${estimateLineItemURI}/v1/${estimateId}/components/replace`);
        expect(request.request.body.replacementComponent.id).toBeUndefined();
        expect(request.request.method).toEqual('POST');
        expect(request.request.body.estimateLineItemId).toEqual(requestData.estimateLineItemId);
        expect(request.request.body.replacementComponent).toEqual(requestData.replacementComponent);
        expect(request.request.body.existingItemSizeString).toEqual(requestData.existingItemSizeString);
        expect(request.request.body.existingItemId).toEqual(requestData.existingItemId);
      })
    );

    it('should call notifyEstimateItemUpdate when request succeeds and contains an existingItemId', () => {
      // Arrange
      const estimateId = 'estimateId';
      const requestData = { existingItemId: 'test-id' };
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
      const subject: EstimateLineItemService = TestBed.inject(EstimateLineItemService);

      // Act
      subject.replaceEstimateLineItem(estimateId, requestData).subscribe();

      // Assert - respond to the HTTP request
      const estimateLineItemURI = TestBed.inject(ESTIMATE_LINE_ITEM_BASE_URI);
      const request = httpTestingController.expectOne(`${estimateLineItemURI}/v1/${estimateId}/components/replace`);
      request.flush({ success: true });

      // Assert - verify the notification was triggered
      expect(estimateItemUpdateNotificationsService.notifyEstimateItemUpdate).toHaveBeenCalledTimes(1);
    });

    it('should not call notifyEstimateItemUpdate when request succeeds but request has no existingItemId', () => {
      // Arrange
      const estimateId = 'estimateId';
      const requestData = { otherData: 'test' }; // Missing existingItemId
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
      const subject: EstimateLineItemService = TestBed.inject(EstimateLineItemService);

      // Act
      subject.replaceEstimateLineItem(estimateId, requestData).subscribe();

      // Assert - respond to the HTTP request
      const estimateLineItemURI = TestBed.inject(ESTIMATE_LINE_ITEM_BASE_URI);
      const request = httpTestingController.expectOne(`${estimateLineItemURI}/v1/${estimateId}/components/replace`);
      request.flush({ success: true });

      // Assert - verify the notification was not triggered
      expect(estimateItemUpdateNotificationsService.notifyEstimateItemUpdate).not.toHaveBeenCalled();
    });

    it('should not call notifyEstimateItemUpdate when request fails', () => {
      // Arrange
      const estimateId = 'estimateId';
      const requestData = { existingItemId: 'test-id' };
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
      const subject: EstimateLineItemService = TestBed.inject(EstimateLineItemService);

      // Act
      subject.replaceEstimateLineItem(estimateId, requestData).subscribe();

      // Assert - respond with error to the HTTP request
      const estimateLineItemURI = TestBed.inject(ESTIMATE_LINE_ITEM_BASE_URI);
      const request = httpTestingController.expectOne(`${estimateLineItemURI}/v1/${estimateId}/components/replace`);
      request.flush({ message: 'Network error' }, { status: 500, statusText: 'Server Error' });

      // Assert - verify the notification was not triggered
      expect(estimateItemUpdateNotificationsService.notifyEstimateItemUpdate).not.toHaveBeenCalled();
    });
  });

  it('should get the count of estimate line items', () => {
    const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
    const subject: EstimateLineItemService = TestBed.inject(EstimateLineItemService);

    let emittedResult = null;
    const estimateId = '1234';
    const lineItemId = '1';
    subject.getItemsCount(estimateId, lineItemId).subscribe((result) => (emittedResult = result));

    const estimateLineItemURI = TestBed.inject(ESTIMATE_LINE_ITEM_BASE_URI);
    const request = httpTestingController.expectOne(
      `${estimateLineItemURI}/v2/estimatelineitem/records/items-count/${estimateId}/${lineItemId}`
    );

    expect(request.request.method).toEqual('GET');
    request.flush('true');
    expect(emittedResult).toBeTruthy();
  });

  describe('getAnnotationsByEstimateIdAndGroupTypes', () => {
    it('should call the annotations service to get the items by annotationGroupIds', () => {
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
      const subject: EstimateLineItemService = TestBed.inject(EstimateLineItemService);

      const annotationGroupIds = ['1', '2'];
      const estimateId = 'estimate-id-1';

      subject.getItemsByAnnotationGroupIds(annotationGroupIds, estimateId).subscribe();

      const estimateLineItemURI = TestBed.inject(ESTIMATE_LINE_ITEM_BASE_URI);
      const req = httpTestingController.expectOne(
        `${estimateLineItemURI}/v1/${estimateId}/view/annotated-lines?AnnotationGroupIds=${annotationGroupIds[0]}&AnnotationGroupIds=${annotationGroupIds[1]}`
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
      workBreakdown5: { value: 'WBS5', action: WbsUpdateAction.Set },
      workBreakdown6: { value: 'WBS6', action: WbsUpdateAction.Set },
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
      WorkBreakdown5: wbsUpdateRequest.workBreakdown5,
      WorkBreakdown6: wbsUpdateRequest.workBreakdown6,
    });

    request.flush(true);

    expect(results.length).toEqual(1);
    expect(results[0]).toBe(true);
  });

  describe('replaceAssembly', () => {
    it('should replace the Assembly with correct request payload', () => {
      const requestData = {
        estimateId: 'estimate-123',
        estimateLineItemId: 'assembly-456',
        newDescription: 'New Assembly Description',
        newItemId: 'new-item-789',
        catalog: Catalog.Assemblies,
        replaceAll: false,
        components: [
          {
            catalog: Catalog.Custom,
            discountMultiplier: 1,
            itemDescription: 'Component 1',
            itemId: 'comp-1',
            labor: 10,
            laborQuantity: 5,
            measureType: ItemMeasureType.Count,
            netPrice: 100,
            origin: Origin.Manual,
            priceQuantity: 5,
            unitPrice: 20,
            calculationBaseType: CalculationBaseType.Count,
            itemFrequency: 1,
            itemQuantity: 5,
          },
        ],
      };

      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
      const subject: EstimateLineItemService = TestBed.inject(EstimateLineItemService);

      subject.replaceAssembly(requestData).subscribe();

      const estimateLineItemURI = TestBed.inject(ESTIMATE_LINE_ITEM_BASE_URI);
      const request = httpTestingController.expectOne(`${estimateLineItemURI}/v2/assemblylineitem/replaceAssembly`);

      expect(request.request.method).toEqual('POST');
      expect(request.request.body).toEqual(requestData);
      expect(request.request.body.estimateId).toEqual(requestData.estimateId);
      expect(request.request.body.estimateLineItemId).toEqual(requestData.estimateLineItemId);
      expect(request.request.body.newDescription).toEqual(requestData.newDescription);
      expect(request.request.body.newItemId).toEqual(requestData.newItemId);
      expect(request.request.body.catalog).toEqual(requestData.catalog);
      expect(request.request.body.replaceAll).toEqual(requestData.replaceAll);
      expect(request.request.body.components).toEqual(requestData.components);
    });

    it('should replace the Assembly with replaceAll flag set to true', () => {
      const requestData = {
        estimateId: 'estimate-999',
        estimateLineItemId: 'assembly-888',
        newDescription: 'Replace All Assembly',
        newItemId: 'new-item-999',
        catalog: Catalog.Luckins,
        replaceAll: true,
        components: [],
      };

      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
      const subject: EstimateLineItemService = TestBed.inject(EstimateLineItemService);

      subject.replaceAssembly(requestData).subscribe();

      const estimateLineItemURI = TestBed.inject(ESTIMATE_LINE_ITEM_BASE_URI);
      const request = httpTestingController.expectOne(`${estimateLineItemURI}/v2/assemblylineitem/replaceAssembly`);

      expect(request.request.method).toEqual('POST');
      expect(request.request.body.replaceAll).toEqual(true);
    });

    it('should call notifyEstimateItemUpdate when request succeeds and contains an estimateLineItemId', () => {
      const requestData = {
        estimateId: 'estimate-123',
        estimateLineItemId: 'assembly-456',
        newDescription: 'New Assembly',
        newItemId: 'new-item-123',
        catalog: Catalog.Custom,
        replaceAll: false,
        components: [],
      };

      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
      const subject: EstimateLineItemService = TestBed.inject(EstimateLineItemService);

      subject.replaceAssembly(requestData).subscribe();

      const estimateLineItemURI = TestBed.inject(ESTIMATE_LINE_ITEM_BASE_URI);
      const request = httpTestingController.expectOne(`${estimateLineItemURI}/v2/assemblylineitem/replaceAssembly`);
      request.flush({ success: true });

      expect(estimateItemUpdateNotificationsService.notifyEstimateItemUpdate).toHaveBeenCalledTimes(1);
    });

    it('should not call notifyEstimateItemUpdate when request succeeds but request has no estimateLineItemId', () => {
      const requestData = {
        estimateId: 'estimate-123',
        newDescription: 'New Assembly',
        newItemId: 'new-item-123',
        catalog: Catalog.Custom,
        replaceAll: false,
        components: [],
      };

      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
      const subject: EstimateLineItemService = TestBed.inject(EstimateLineItemService);

      subject.replaceAssembly(requestData).subscribe();

      const estimateLineItemURI = TestBed.inject(ESTIMATE_LINE_ITEM_BASE_URI);
      const request = httpTestingController.expectOne(`${estimateLineItemURI}/v2/assemblylineitem/replaceAssembly`);
      request.flush({ success: true });

      expect(estimateItemUpdateNotificationsService.notifyEstimateItemUpdate).not.toHaveBeenCalled();
    });

    it('should not call notifyEstimateItemUpdate when request fails', () => {
      const requestData = {
        estimateId: 'estimate-123',
        estimateLineItemId: 'assembly-456',
        newDescription: 'New Assembly',
        newItemId: 'new-item-123',
        catalog: Catalog.Custom,
        replaceAll: false,
        components: [],
      };

      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
      const subject: EstimateLineItemService = TestBed.inject(EstimateLineItemService);

      subject.replaceAssembly(requestData).subscribe(
        () => {},
        () => {}
      );

      const estimateLineItemURI = TestBed.inject(ESTIMATE_LINE_ITEM_BASE_URI);
      const request = httpTestingController.expectOne(`${estimateLineItemURI}/v2/assemblylineitem/replaceAssembly`);
      request.flush({ message: 'Network error' }, { status: 500, statusText: 'Server Error' });

      expect(estimateItemUpdateNotificationsService.notifyEstimateItemUpdate).not.toHaveBeenCalled();
    });
  });

  describe('getAuditTrailDataSource', () => {
    it('should validate that an estimate id has been specified', () => {
      const estimateLineItemService = TestBed.inject(EstimateLineItemService);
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
        loadUrl: `auditTrailURI`,
        errorHandler: (error) => {},
      };

      jest.spyOn(AspNetData, 'createStore').mockReturnValue(getStore(options));

      expect(() => estimateLineItemService.getAuditTrailDataSource('')).toThrow(
        'Invalid options provided: estimate id was not provided!'
      );
    });

    it('should check the value of the data source', () => {
      const service: EstimateLineItemService = TestBed.inject(EstimateLineItemService);
      const result: any = service.getAuditTrailDataSource('testEstimateId');

      expect(result).toBeDefined();
      expect(result.key()).toEqual('id');
    });

    it('should append authorization token on header before making request', () => {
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
        loadUrl: `auditTrailUri`,
        errorHandler: (error) => {},
      };

      const estimateLineItemService = TestBed.inject(EstimateLineItemService);

      const createStoreSpy = jest.spyOn(AspNetData, 'createStore').mockReturnValue(getStore(options));

      estimateLineItemService.getAuditTrailDataSource('123');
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
        loadUrl: `auditTrailUri`,
        errorHandler: (error) => {},
      };

      const estimateLineItemService = TestBed.inject(EstimateLineItemService);

      const createStoreSpy = jest.spyOn(AspNetData, 'createStore').mockReturnValue(getStore(options));

      estimateLineItemService.getAuditTrailDataSource('123');
      const beforeSendOptions = { headers: <any>{}, data: { values: '{"netPrice":1}' } as any };
      createStoreSpy.mock.calls[0][0].onBeforeSend('update', beforeSendOptions);

      expect(beforeSendOptions.data.estimateId).toEqual('123');
    });

    it('should add component identifiers when net price and discount multiplier are updated together', () => {
      // Arrange
      const getStore = (options: any) => {
        const store = new CustomStore(options);
        store.load = (): any => Promise.resolve([{ id: 123, itemName: 'widget' }]);
        return store;
      };

      const options: AspNetData.Options = {
        key: 'id',
        onBeforeSend: (method: any, options: any) => {},
        loadUrl: `auditTrailUri`,
        errorHandler: (error) => {},
      };

      const estimateLineItemService = TestBed.inject(EstimateLineItemService);
      const createStoreSpy = jest.spyOn(AspNetData, 'createStore').mockReturnValue(getStore(options));
      const datasourceConfig = estimateLineItemService.getAuditTrailDataSource('123');

      jest.spyOn(datasourceConfig, 'items').mockReturnValue([
        {
          id: '1',
          itemId: 'item-id',
          replacedId: 'replace-id',
          isDesignation: false,
        },
      ]);

      const beforeSendOptions: any = {
        headers: {},
        data: {
          key: '1',
          values: JSON.stringify({ netPrice: 100, discountMultiplier: 2 }),
        },
      };

      // Act
      createStoreSpy.mock.calls[0][0].onBeforeSend('update', beforeSendOptions);

      // Assert
      expect(beforeSendOptions.data.key).toEqual(JSON.stringify([]));
      expect(beforeSendOptions.data.itemId).toEqual('item-id');
      expect(beforeSendOptions.data.alternateReplacedId).toEqual('replace-id');
      expect(beforeSendOptions.data.isDesignation).toEqual(false);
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
        loadUrl: `auditTrailUri`,
        errorHandler: (error) => {},
      };

      const estimateLineItemService = TestBed.inject(EstimateLineItemService);

      const createStoreSpy = jest.spyOn(AspNetData, 'createStore').mockReturnValue(getStore(options));

      estimateLineItemService.getAuditTrailDataSource('123');
      const beforeSendOptions = { headers: <any>{}, data: null } as any;
      createStoreSpy.mock.calls[0][0].onBeforeSend('update', beforeSendOptions);

      expect(beforeSendOptions.data).toBeNull();
    });

    [{ propertyName: 'netPrice' }, { propertyName: 'labor' }, { propertyName: 'discountMultiplier' }].forEach(
      (testCase) => {
        describe(`${testCase.propertyName} for audit trail`, () => {
          it('should add updated items itemId, replacedId, isDesignation to request and set the key to empty array', () => {
            const options = { data: {} };
            const estimateLineItemService = TestBed.inject(EstimateLineItemService);
            const getStore = (options: any) => {
              const store = new CustomStore(options);
              store.load = (): any => {
                return Promise.resolve([{ id: 123, itemName: 'widget' }]);
              };
              return store;
            };
            const createStoreSpy = jest.spyOn(AspNetData, 'createStore').mockReturnValue(getStore(options));

            var datasourceConfig = estimateLineItemService.getAuditTrailDataSource('123');

            const updateItem = {
              id: '1',
              itemId: 'item-id',
              replacedId: 'replace-id',
              isDesignation: false,
            };
            const otherItem = { id: '2', itemId: 'x', replaceId: 'z', isDesignation: true };
            jest.spyOn(datasourceConfig, 'items').mockReturnValue([updateItem, otherItem]);

            const beforeSendOptions: any = {
              headers: {},
              data: {
                key: '1',
                values: JSON.stringify({ [testCase.propertyName]: 1 }),
              },
            };
            createStoreSpy.mock.calls[0][0].onBeforeSend('update', beforeSendOptions);

            expect(beforeSendOptions.data.key).toEqual(JSON.stringify([]));
            expect(beforeSendOptions.data.itemId).toEqual('item-id');
            expect(beforeSendOptions.data.alternateReplacedId).toEqual('replace-id');
            expect(beforeSendOptions.data.isDesignation).toEqual(false);
          });
        });
      }
    );

    it('should not append estimateId on load request options data', () => {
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
        loadUrl: `auditTrailUri`,
        errorHandler: (error) => {},
      };

      const estimateLineItemService = TestBed.inject(EstimateLineItemService);

      const createStoreSpy = jest.spyOn(AspNetData, 'createStore').mockReturnValue(getStore(options));

      estimateLineItemService.getAuditTrailDataSource('123');
      const beforeSendOptions = { headers: {}, data: {} } as any;
      createStoreSpy.mock.calls[0][0].onBeforeSend('load', beforeSendOptions);

      expect(beforeSendOptions.data).toEqual({});
      expect(beforeSendOptions.data.estimateId).toBeUndefined();
    });

    it('should map deferred load result to { data, totalCount }', async () => {
      const deferredResult: any = {
        done: (callback: (data: any, extra: any) => void) => {
          callback([{ id: '1' }], { totalCount: 7 });
          return deferredResult;
        },
        fail: jest.fn().mockReturnThis(),
      };

      const baseStore: any = {
        load: jest.fn().mockReturnValue(deferredResult),
        byKey: jest.fn(),
        update: jest.fn(),
      };

      jest.spyOn(AspNetData, 'createStore').mockReturnValue(baseStore);

      const service: EstimateLineItemService = TestBed.inject(EstimateLineItemService);
      const datasource = service.getAuditTrailDataSource('123');

      const loadResult = await (datasource.store() as any).load({ skip: 0 });

      expect(baseStore.load).toHaveBeenCalledWith({ skip: 0 });
      expect(loadResult).toEqual({ data: [{ id: '1' }], totalCount: 7 });
    });

    it('should reject wrapped load promise when deferred fail callback is triggered', async () => {
      const loadError = new Error('load failed');

      const deferredResult: any = {
        done: jest.fn().mockReturnThis(),
        fail: (callback: (error: Error) => void) => {
          callback(loadError);
          return deferredResult;
        },
      };

      const baseStore: any = {
        load: jest.fn().mockReturnValue(deferredResult),
        byKey: jest.fn(),
        update: jest.fn(),
      };

      jest.spyOn(AspNetData, 'createStore').mockReturnValue(baseStore);

      const service: EstimateLineItemService = TestBed.inject(EstimateLineItemService);
      const datasource = service.getAuditTrailDataSource('123');

      await expect((datasource.store() as any).load({})).rejects.toThrow('load failed');
    });

    it('should proxy byKey and update for getAuditTrailDataSource wrappedStore', async () => {
      const byKeyResult = { id: 'line-item-2' };
      const updateResult = { id: 'line-item-2', labor: 3 };

      const baseStore: any = {
        load: jest.fn(),
        byKey: jest.fn().mockResolvedValue(byKeyResult),
        update: jest.fn().mockResolvedValue(updateResult),
      };

      jest.spyOn(AspNetData, 'createStore').mockReturnValue(baseStore);

      const service: EstimateLineItemService = TestBed.inject(EstimateLineItemService);
      const datasource = service.getAuditTrailDataSource('123');

      const wrappedStore: any = datasource.store();
      const byKeyValue = await wrappedStore.byKey('line-item-2');
      const updatedValue = await wrappedStore.update('line-item-2', { labor: 3 });

      expect(baseStore.byKey).toHaveBeenCalledWith('line-item-2');
      expect(baseStore.update).toHaveBeenCalledWith('line-item-2', { labor: 3 });
      expect(byKeyValue).toEqual(byKeyResult);
      expect(updatedValue).toEqual(updateResult);
    });

    it('should set loadParams with estimateId', () => {
      const getStore = (options: any) => new CustomStore(options);
      const createStoreSpy = jest.spyOn(AspNetData, 'createStore').mockImplementation((options) => {
        expect(options.loadParams).toEqual({
          estimateId: '123',
        });
        return getStore(options);
      });

      const service: EstimateLineItemService = TestBed.inject(EstimateLineItemService);
      service.getAuditTrailDataSource('123');

      expect(createStoreSpy).toHaveBeenCalled();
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

      const service: EstimateLineItemService = TestBed.inject(EstimateLineItemService);
      service.getAuditTrailDataSource('testEstimateId');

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

      const service: EstimateLineItemService = TestBed.inject(EstimateLineItemService);
      service.getAuditTrailDataSource('testEstimateId');

      // Act
      configuredOptions.onBeforeSend('load', {});
      configuredOptions.errorHandler({ message: 'load error' } as Error);

      expect(toastService.error).toHaveBeenCalledWith('load error');
    });

    it('should dispatch auditTrailLoadedSuccess when datasource onChanged fires', () => {
      const service = TestBed.inject(EstimateLineItemService);
      const store = TestBed.inject(MockStore);
      const dispatchSpy = jest.spyOn(store, 'dispatch');

      const estimateId = 'testEstimateId';

      const datasource: DataSource = service.getAuditTrailDataSource(estimateId);

      // Trigger the 'changed' event that onChanged is wired to
      (datasource as any)._fireChanged();

      expect(dispatchSpy).toHaveBeenCalledWith(auditTrailLoadedSuccess());
    });

    it('should set loadUrl to the audit trail endpoint', () => {
      let configuredOptions: AspNetData.Options;
      jest.spyOn(AspNetData, 'createStore').mockImplementation((options) => {
        configuredOptions = options;
        return new CustomStore({ key: 'id', load: jest.fn().mockResolvedValue([]) });
      });

      const estimateId = 'test-estimate-id';
      const service: EstimateLineItemService = TestBed.inject(EstimateLineItemService);
      const estimateLineItemURI = TestBed.inject(ESTIMATE_LINE_ITEM_BASE_URI);

      service.getAuditTrailDataSource(estimateId);

      expect(configuredOptions.loadUrl).toEqual(`${estimateLineItemURI}/v1/${estimateId}/view/audit-trail`);
    });

    it('should set updateUrl to the estimate line item records endpoint', () => {
      let configuredOptions: AspNetData.Options;
      jest.spyOn(AspNetData, 'createStore').mockImplementation((options) => {
        configuredOptions = options;
        return new CustomStore({ key: 'id', load: jest.fn().mockResolvedValue([]) });
      });

      const estimateId = 'test-estimate-id';
      const service: EstimateLineItemService = TestBed.inject(EstimateLineItemService);
      const estimateLineItemURI = TestBed.inject(ESTIMATE_LINE_ITEM_BASE_URI);

      service.getAuditTrailDataSource(estimateId);

      expect(configuredOptions.updateUrl).toEqual(`${estimateLineItemURI}/v2/estimatelineitem/records`);
    });
  });
});
