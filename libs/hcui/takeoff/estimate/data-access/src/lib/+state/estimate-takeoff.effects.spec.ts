import { TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { AssemblyType, CalculationBaseType, Catalog, ItemMeasureType } from '@hcworkspace/data-models/estimate-models';
import { AssembliesTakeoffApi } from '@hcworkspace/hcui/takeoff/assemblies/api';
import { NewAssemblyComponent } from '@hcworkspace/hcui/takeoff/assemblies/model';
import { AssemblyMapperService } from '@hcworkspace/hcui/takeoff/assemblies/util';
import { TypicalsApi } from '@hcworkspace/hcui/takeoff/typicals/api';
import { WbsUpdate, WbsUpdateAction } from '@hcworkspace/hcui/wbs/model';
import { ToastService } from '@hcworkspace/shared/legacy/utils-common';
import { EstimateLineItem, Origin } from '@hcworkspace/takeoff/estimate/model';
import { EstimateLineItemMapper } from '@hcworkspace/takeoff/estimate/util';
import { TranslocoService, TranslocoTestingModule } from '@jsverse/transloco';
import { provideMockActions } from '@ngrx/effects/testing';
import { MockService } from 'ng-mocks';
import * as rxjs from 'rxjs';
import { EMPTY, of, ReplaySubject, throwError } from 'rxjs';
import { EstimateLineItemService } from '../services/estimate-line-item.service';
import { SelectedItemsSignalService } from '../services/selected-items-signal.service';
import * as EstimateTakeoffActions from './estimate-takeoff.actions';
import { EstimateTakeoffEffects } from './estimate-takeoff.effects';
import { EstimateTakeoffFacade } from './estimate-takeoff.facade';
import { AnnotationsApi } from '@hcworkspace/shared/estimating/annotations/api';
import { CoreTakeoffAction } from '@hcworkspace/hcui/takeoff/core/data-access';
import { ComponentDefinition } from '@hcworkspace/takeoff/estimate/model';

describe('EstimateTakeoffEffects', () => {
  let actions$: ReplaySubject<any>;
  let mockLineItem: EstimateLineItem;
  let mockMappedComponent: ComponentDefinition;

  beforeEach(() => {
    actions$ = new ReplaySubject(1);
    mockLineItem = {
      id: '345667',
      catalog: Catalog.Luckins,
      catalogNumber: '12345',
      discountMultiplier: 1,
      estimateId: '1',
      itemId: '1',
      itemDescription: 'Test description',
      itemType: 'itemType',
      manufacturer: 'test manufacturer',
      material: ' ',
      netPrice: 0,
      origin: Origin.Manual,
      priceTotal: 0,
      sizeString: 'No Size',
      isAssembly: false,
      labor: 1,
      laborQuantity: 1,
      laborTotal: 100,
      priceQuantity: 1,
      quantity: 10,
      sizes: [],
      unitPrice: 1,
      wbsMetadata: undefined,
      annotationGroupId: 'id',
      laborValues: {},
    };
    mockMappedComponent = {
      catalog: mockLineItem.catalog,
      catalogNumber: mockLineItem.catalogNumber,
      color: mockLineItem.componentProperties?.color,
      discountMultiplier: mockLineItem.discountMultiplier,
      finish: mockLineItem.componentProperties?.finish,
      installationType: mockLineItem.componentProperties?.installationType,
      itemDescription: mockLineItem.itemDescription,
      itemId: mockLineItem.itemId,
      itemType: mockLineItem.itemType,
      labor: mockLineItem.labor,
      laborOrigin: mockLineItem.laborOrigin,
      laborQuantity: mockLineItem.laborQuantity,
      laborType: mockLineItem.laborType,
      laborValues: mockLineItem.laborValues,
      manufacturer: mockLineItem.manufacturer,
      material: mockLineItem.componentProperties?.material,
      measureType: mockLineItem.measureType,
      netPrice: mockLineItem.netPrice,
      origin: mockLineItem.origin,
      priceOrigin: mockLineItem.priceOrigin,
      priceQuantity: mockLineItem.priceQuantity,
      sizes: mockLineItem.sizes,
      sizeString: mockLineItem.sizeString,
      unitPrice: mockLineItem.unitPrice,
      upc: mockLineItem.componentProperties?.upc,
      tsi: mockLineItem.componentProperties?.tsi,
    };
    const estimateItemServiceStub = MockService(EstimateLineItemService, {
      createComponentLineItem() {
        return EMPTY;
      },
      getDataSourceConfiguration() {
        return undefined;
      },
      updateLineItemQuantities() {
        return EMPTY;
      },
      getItemsByAnnotationGroupIds() {
        return EMPTY;
      },
    });

    const estimateTakeoffFacadeStub = MockService(EstimateTakeoffFacade, {
      selectedLineItem$: EMPTY,
    });

    const assembliesTakeoffApi = {
      getAssembly: jest.fn().mockReturnValue(EMPTY),
    };

    const typicalApiStub = {
      getTypicalRowDetails() {},
    };

    const toastServiceStub: ToastService = <any>{
      success(): any {},
      error(message: string) {},
    };

    const selectedItemsSignalService = MockService(SelectedItemsSignalService, {
      setSelectedItems: jest.fn(),
      getSelectedItems: jest.fn(),
      deleteSelectedItems: jest.fn(),
    });

    const estimateLineItemMapperStub = MockService(EstimateLineItemMapper, {
      mapToNewAssemblyComponent: jest.fn(),
      mapToComponentDefinition: jest.fn(),
      mapToCreateComponentLineItemRequest: jest.fn(),
    });

    const assemblyMapperServiceStub = MockService(AssemblyMapperService, {
      mapAssemblyViewToEstimateLineItem: jest.fn().mockReturnValue([mockLineItem]),
    });

    const annotationsApi = {
      updateDescriptionsByTakeoffIds() {},
    };

    const router: Router = {
      navigate: () => {},
      get queryParams() {
        return of({ isEditTypicals: false });
      },
    } as any;
    TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
      ],
      providers: [
        EstimateTakeoffEffects,
        { provide: EstimateLineItemService, useFactory: () => estimateItemServiceStub },
        { provide: TypicalsApi, useFactory: () => typicalApiStub },
        { provide: ToastService, useFactory: () => toastServiceStub },
        { provide: EstimateTakeoffFacade, useValue: estimateTakeoffFacadeStub },
        { provide: AssembliesTakeoffApi, useValue: assembliesTakeoffApi },
        { provide: SelectedItemsSignalService, useValue: selectedItemsSignalService },
        { provide: Router, useFactory: () => router },
        { provide: EstimateLineItemMapper, useFactory: () => estimateLineItemMapperStub },
        { provide: AssemblyMapperService, useFactory: () => assemblyMapperServiceStub },
        { provide: AnnotationsApi, useFactory: () => annotationsApi },
        provideMockActions(() => actions$),
      ],
    });
  });

  it('should be created', () => {
    const effect = TestBed.inject(EstimateTakeoffEffects);
    expect(effect).toBeTruthy();
  });

  describe('duplicateEstimateLineItems$', () => {
    it('should call duplicateEstimateLineItems() method and dispatch duplicateEstimateLineItemsSuccess() action when service result is valid', () => {
      const estimateId: string = 'estimateId';
      const lineItems: EstimateLineItem[] = [
        <EstimateLineItem>{ id: '100', itemDescription: 'itemDescription' },
        <EstimateLineItem>{ id: '200', itemDescription: 'itemDescription' },
      ];
      const estimateItemService = TestBed.inject(EstimateLineItemService);
      const serviceSpy = jest.spyOn(estimateItemService, 'duplicateEstimateLineItems').mockReturnValue(of(true));
      const toastServiceStub = TestBed.inject(ToastService);
      const duplicateToastSpy = jest.spyOn(toastServiceStub, 'success');

      actions$.next(EstimateTakeoffActions.duplicateEstimateLineItems({ estimateId, lineItems }));
      const effect = TestBed.inject(EstimateTakeoffEffects);

      const emits = [];
      effect.duplicateEstimateLineItems$.subscribe((action) => emits.push(action));
      expect(emits[0]).toEqual(EstimateTakeoffActions.duplicateEstimateLineItemsSuccess());

      expect(serviceSpy).toHaveBeenCalledTimes(1);
      expect(duplicateToastSpy).toHaveBeenCalledTimes(1);
    });

    it('should dispatch estimateTakeoffError action on duplicate when there is an error thrown by estimateItemService.duplicateEstimateLineItems()', (done) => {
      const estimateId: string = 'estimateId';
      const lineItems: EstimateLineItem[] = [
        <EstimateLineItem>{ id: '100', itemDescription: 'itemDescription' },
        <EstimateLineItem>{ id: '200', itemDescription: 'itemDescription' },
      ];

      const estimateItemService = TestBed.inject(EstimateLineItemService);
      const errorMessage = { message: '500 Server error', status: 500 };
      jest.spyOn(estimateItemService, 'duplicateEstimateLineItems').mockReturnValue(throwError(errorMessage));
      const toastServiceStub = TestBed.inject(ToastService);
      const duplicateToastSpy = jest.spyOn(toastServiceStub, 'error');

      actions$.next(EstimateTakeoffActions.duplicateEstimateLineItems({ estimateId, lineItems }));

      const effect = TestBed.inject(EstimateTakeoffEffects);

      effect.duplicateEstimateLineItems$.subscribe((result) => {
        expect(result).toEqual(EstimateTakeoffActions.estimateTakeoffError());
        expect(duplicateToastSpy).toHaveBeenCalledTimes(1);
        done();
      });
    });
  });

  describe('createEstimateLineItem$', () => {
    it('should dispatch createLineItemSuccess() action when service result is valid', () => {
      const estimateItem: EstimateLineItem = mockLineItem;
      const estimateItemService = TestBed.inject(EstimateLineItemService);
      const serviceSpy = jest.spyOn(estimateItemService, 'createComponentLineItem').mockReturnValue(of(estimateItem));

      const toastServiceStub = TestBed.inject(ToastService);
      const createToastSpy = jest.spyOn(toastServiceStub, 'success');

      actions$.next(EstimateTakeoffActions.createLineItem({ item: estimateItem }));
      const effect = TestBed.inject(EstimateTakeoffEffects);

      const emits = [];
      effect.createEstimateLineItem$.subscribe((action) => emits.push(action));
      expect(emits[0]).toEqual(EstimateTakeoffActions.createLineItemSuccess({ item: estimateItem }));

      expect(serviceSpy).toHaveBeenCalledTimes(1);
      expect(createToastSpy).toHaveBeenCalledTimes(1);
    });

    it('should dispatch estimateTakeoffError action when there is an error thrown', () => {
      actions$.next(EstimateTakeoffActions.createLineItem({ item: mockLineItem }));
      const estimateItemService = TestBed.inject(EstimateLineItemService);

      const errorMessage = { message: 'Server error', status: 500 };
      jest.spyOn(estimateItemService, 'createComponentLineItem').mockReturnValue(throwError(errorMessage));

      const toastServiceStub = TestBed.inject(ToastService);
      const createToastSpy = jest.spyOn(toastServiceStub, 'error');

      const effect = TestBed.inject(EstimateTakeoffEffects);

      effect.createEstimateLineItem$.subscribe((result) => {
        expect(createToastSpy).toHaveBeenCalledTimes(1);
        expect(result).toEqual(EstimateTakeoffActions.estimateTakeoffError());
      });
    });

    it('should dispatch setLineItemDescriptionAlreadyExists action when there is an error with status code 409 thrown', () => {
      actions$.next(EstimateTakeoffActions.createLineItem({ item: mockLineItem }));
      const estimateItemService = TestBed.inject(EstimateLineItemService);

      const errorMessage = { message: 'Server error', status: 409 };
      jest.spyOn(estimateItemService, 'createComponentLineItem').mockReturnValue(throwError(errorMessage));

      const toastServiceStub = TestBed.inject(ToastService);
      const createToastSpy = jest.spyOn(toastServiceStub, 'error');

      const effect = TestBed.inject(EstimateTakeoffEffects);

      effect.createEstimateLineItem$.subscribe((result) => {
        expect(createToastSpy).toHaveBeenCalledTimes(1);
        expect(result).toEqual(EstimateTakeoffActions.setIsLineItemDescriptionUniqueError({ isError: true }));
      });
    });
  });

  describe('getTypicalLineItemDetails$', () => {
    it('should call getTypicalRowDetails() method and dispatch expandedRowItemDetailsLoaded() action when service result is valid', () => {
      const typicalDefinition = {
        items: [mockLineItem],
        categoryName: 'test category',
      };
      const typicalsApi = TestBed.inject(TypicalsApi);
      const serviceSpy = jest.spyOn(typicalsApi, 'getTypicalRowDetails').mockReturnValue(of(<any>typicalDefinition));

      actions$.next(
        EstimateTakeoffActions.getTypicalLineItemDetails({ estimateId: '12345', typicalLineItemId: '5678' })
      );
      const effect = TestBed.inject(EstimateTakeoffEffects);

      const emits = [];
      effect.getTypicalLineItemDetails$.subscribe((action) => emits.push(action));
      expect(emits[0]).toEqual(
        EstimateTakeoffActions.expandedRowItemDetailsLoaded({
          items: typicalDefinition.items,
          rowId: '5678',
          selectedWbsCategoryName: 'test category',
        })
      );

      expect(serviceSpy).toHaveBeenCalledTimes(1);
    });

    it('should call getAssembly() method and dispatch an estimateTakeoffError() action when service throws an error', () => {
      const typicalsApi = TestBed.inject(TypicalsApi);
      const errorMessage = { message: 'Server error', status: 500 };
      const serviceSpy = jest.spyOn(typicalsApi, 'getTypicalRowDetails').mockReturnValue(throwError(errorMessage));

      actions$.next(
        EstimateTakeoffActions.getTypicalLineItemDetails({ estimateId: '12345', typicalLineItemId: '5678' })
      );
      const effect = TestBed.inject(EstimateTakeoffEffects);

      effect.getTypicalLineItemDetails$.subscribe((result) => {
        expect(result).toEqual(EstimateTakeoffActions.expandedRowItemDetailsError());
      });
    });
  });

  describe('getAssemblyLineItemDetails$', () => {
    it('should call getAssembly() method and dispatch expandedRowItemDetailsLoaded() action when service result is valid', () => {
      const assemblyView = {
        header: { estimateId: '12345' },
        components: [
          {
            id: 'component-id',
            catalog: Catalog.Assemblies,
            itemDescription: 'component-description',
            itemId: 'component-item-id',
            itemType: 'item-type',
            measureType: ItemMeasureType.Count,
            labor: 0,
            laborQuantity: 0,
            laborValues: {},
            priceQuantity: 1,
            quantity: 1,
            unitPrice: 0,
          },
        ],
      };
      const assembliesTakeoffApi = TestBed.inject(AssembliesTakeoffApi);
      const serviceSpy = jest.spyOn(assembliesTakeoffApi, 'getAssembly').mockReturnValue(of(<any>assemblyView));
      const assemblyMapperService = TestBed.inject(AssemblyMapperService);
      const mapperSpy = jest
        .spyOn(assemblyMapperService, 'mapAssemblyViewToEstimateLineItem')
        .mockReturnValue([mockLineItem]);

      actions$.next(
        EstimateTakeoffActions.getAssemblyLineItemDetails({ estimateId: '12345', assemblyLineItemId: '5678' })
      );
      const effect = TestBed.inject(EstimateTakeoffEffects);

      const emits = [];
      effect.getAssemblyLineItemDetails$.subscribe((action) => emits.push(action));
      expect(emits[0]).toEqual(
        EstimateTakeoffActions.expandedRowItemDetailsLoaded({
          items: [mockLineItem],
          rowId: '5678',
          selectedWbsCategoryName: '',
        })
      );

      expect(serviceSpy).toHaveBeenCalledTimes(1);
      expect(mapperSpy).toHaveBeenCalledTimes(1);
    });

    it('should call getAssembly() method and dispatch an estimateTakeoffError() action when service throws an error', () => {
      const assembliesTakeoffApi = TestBed.inject(AssembliesTakeoffApi);
      const errorMessage = { message: 'Server error', status: 500 };
      jest.spyOn(assembliesTakeoffApi, 'getAssembly').mockReturnValue(throwError(errorMessage));

      actions$.next(
        EstimateTakeoffActions.getAssemblyLineItemDetails({ estimateId: '12345', assemblyLineItemId: '5678' })
      );
      const effect = TestBed.inject(EstimateTakeoffEffects);

      effect.getAssemblyLineItemDetails$.subscribe((result) => {
        expect(result).toEqual(EstimateTakeoffActions.expandedRowItemDetailsError());
      });
    });
  });

  describe('updateLineItemsQuantities$', () => {
    it('should process batch updates with zip() and dispatch updateLineItemsQuantitiesSuccess() with all line item IDs', () => {
      const estimateItemService = TestBed.inject(EstimateLineItemService);
      const serviceSpy = jest.spyOn(estimateItemService, 'updateLineItemQuantities').mockReturnValue(of(true));

      const quantityUpdates = [
        { itemId: '12345', count: 7, length: 3 },
        { itemId: '67890', count: 2, length: 5 },
      ];

      actions$.next(
        EstimateTakeoffActions.updateLineItemsQuantities({
          quantityUpdates: quantityUpdates,
        })
      );

      const effect = TestBed.inject(EstimateTakeoffEffects);

      const emits = [];
      effect.updateLineItemsQuantities$.subscribe(
        (action) => emits.push(action),
        () => {}
      );

      expect(emits[0]).toEqual(
        EstimateTakeoffActions.updateLineItemsQuantitiesSuccess({
          lineItemId: ['12345', '67890'],
        })
      );

      expect(serviceSpy).toHaveBeenCalledTimes(2);
      expect(serviceSpy).toHaveBeenNthCalledWith(1, '12345', 7, 3);
      expect(serviceSpy).toHaveBeenNthCalledWith(2, '67890', 2, 5);
    });

    it('should handle failures for some items in the batch and still process the successful ones', () => {
      const estimateItemService = TestBed.inject(EstimateLineItemService);
      const toastServiceStub = TestBed.inject(ToastService);
      const errorToastSpy = jest.spyOn(toastServiceStub, 'error');

      jest.spyOn(estimateItemService, 'updateLineItemQuantities').mockImplementation((itemId) => {
        if (itemId === '12345') {
          return of(true);
        } else {
          return throwError({ message: 'Server error' });
        }
      });

      const quantityUpdates = [
        { itemId: '12345', count: 7, length: 3 },
        { itemId: '67890', count: 2, length: 5 },
      ];

      actions$.next(
        EstimateTakeoffActions.updateLineItemsQuantities({
          quantityUpdates: quantityUpdates,
        })
      );

      const effect = TestBed.inject(EstimateTakeoffEffects);

      const emits = [];
      effect.updateLineItemsQuantities$.subscribe(
        (action) => emits.push(action),
        () => {}
      );

      expect(emits[0]).toEqual(EstimateTakeoffActions.estimateTakeoffError());
      expect(errorToastSpy).toHaveBeenCalled();
    });

    it('should dispatch estimateTakeoffError action when all updates fail', () => {
      const estimateItemService = TestBed.inject(EstimateLineItemService);
      const toastServiceStub = TestBed.inject(ToastService);
      const errorToastSpy = jest.spyOn(toastServiceStub, 'error');

      const errorMessage = { message: 'Server error' };
      estimateItemService.updateLineItemQuantities = jest
        .fn()
        .mockName('updateLineItemQuantities')
        .mockReturnValue(throwError(errorMessage));

      const quantityUpdates = [
        { itemId: '12345', count: 7, length: 3 },
        { itemId: '67890', count: 2, length: 5 },
      ];

      const effect = TestBed.inject(EstimateTakeoffEffects);
      actions$.next(
        EstimateTakeoffActions.updateLineItemsQuantities({
          quantityUpdates: quantityUpdates,
        })
      );

      const emits = [];
      effect.updateLineItemsQuantities$.subscribe((action) => emits.push(action));

      expect(emits[0]).toEqual(EstimateTakeoffActions.estimateTakeoffError());
      expect(errorToastSpy).toHaveBeenCalled();
    });

    it('should dispatch estimateTakeoffError if the zip operator itself fails', () => {
      // Arrange
      const toastService = TestBed.inject(ToastService);
      const errorToastSpy = jest.spyOn(toastService, 'error');

      // Mock the 'zip' operator to return a failing observable. This directly triggers the
      // effect's outer catchError block, simulating an unexpected failure during batch processing.
      const zipSpy = jest.spyOn(rxjs, 'zip').mockReturnValue(throwError(() => new Error('Zip operator failure')));

      const batchData = [{ itemId: '123', count: 1, length: 1 }];

      actions$.next(
        EstimateTakeoffActions.updateLineItemsQuantities({
          quantityUpdates: batchData,
        })
      );

      const effect = TestBed.inject(EstimateTakeoffEffects);
      const emittedActions = [];

      // Act
      effect.updateLineItemsQuantities$.subscribe((action) => {
        emittedActions.push(action);
      });

      // Assert
      expect(zipSpy).toHaveBeenCalled();
      expect(emittedActions[0]).toEqual(EstimateTakeoffActions.estimateTakeoffError());
      expect(errorToastSpy).toHaveBeenCalledWith('estimateTakeoffFeature.updateItem.failedUpdate');
    });
  });

  describe('replaceEstimateLineItem$', () => {
    it('should set estimateLineItemId to null when isReplaceAllEnabled is true', () => {
      const estimateId = 'estimateId';
      const itemToReplace = {} as any;
      const selectedLineItem = {} as any;
      const isReplaceAllEnabled = true;

      const estimateLineItemMapper = TestBed.inject(EstimateLineItemMapper);
      jest.spyOn(estimateLineItemMapper, 'mapToComponentDefinition').mockReturnValue(mockMappedComponent);

      const estimateItemService = TestBed.inject(EstimateLineItemService);
      const serviceSpy = jest.spyOn(estimateItemService, 'replaceEstimateLineItem').mockReturnValue(of(true));

      actions$.next(
        EstimateTakeoffActions.replaceEstimateLineItem({
          estimateId,
          itemToReplace,
          selectedLineItem,
          isReplaceAllEnabled,
        })
      );
      const effect = TestBed.inject(EstimateTakeoffEffects);

      effect.replaceEstimateLineItem$.subscribe();

      // Assert: estimateLineItemId should be null in the requestData
      expect(serviceSpy).toHaveBeenCalledWith(
        estimateId,
        expect.objectContaining({
          estimateLineItemId: null,
          isReplaceAllInstances: true,
          existingItemId: itemToReplace.itemId,
          existingItemSizeString: itemToReplace.sizeString,
          replacementComponent: mockMappedComponent,
        })
      );
    });

    it('should call replaceEstimateLineItem() method and dispatch replaceEstimateLineItemSuccess() action when service result is valid', () => {
      const estimateId: string = 'estimateId';
      const itemToReplace: EstimateLineItem = {
        ...mockLineItem,
        estimateId: estimateId,
        itemDescription: 'itemToReplace',
      };
      const selectedLineItem: EstimateLineItem = {
        ...mockLineItem,
        estimateId: estimateId,
        itemDescription: 'selectedLineItem',
      };
      const isReplaceAllEnabled = false;

      const estimateLineItemMapper = TestBed.inject(EstimateLineItemMapper);
      const mapperSpy = jest
        .spyOn(estimateLineItemMapper, 'mapToComponentDefinition')
        .mockReturnValue(mockMappedComponent);

      const estimateItemService = TestBed.inject(EstimateLineItemService);
      const serviceSpy = jest.spyOn(estimateItemService, 'replaceEstimateLineItem').mockReturnValue(of(true));

      const translocoService = TestBed.inject(TranslocoService);
      jest
        .spyOn(translocoService, 'translate')
        .mockImplementation((args) => 'estimateTakeoffFeature.replaceItem.successReplace')
        .mockReturnValue('Successfully replaced item(s)');

      const toastServiceStub = TestBed.inject(ToastService);
      const successToastSpy = jest.spyOn(toastServiceStub, 'success');
      actions$.next(
        EstimateTakeoffActions.replaceEstimateLineItem({
          estimateId,
          itemToReplace,
          selectedLineItem,
          isReplaceAllEnabled,
        })
      );
      const effect = TestBed.inject(EstimateTakeoffEffects);

      const emits = [];
      effect.replaceEstimateLineItem$.subscribe((action) => emits.push(action));
      expect(emits[0]).toEqual(EstimateTakeoffActions.replaceEstimateLineItemSuccess());

      expect(mapperSpy).toHaveBeenCalledTimes(1);
      expect(mapperSpy).toHaveBeenCalledWith({ ...selectedLineItem });

      expect(serviceSpy).toHaveBeenCalledTimes(1);

      const expectedRequestData = {
        isReplaceAllInstances: isReplaceAllEnabled,
        existingItemId: itemToReplace.itemId,
        estimateLineItemId: itemToReplace.id,
        existingItemSizeString: itemToReplace.sizeString,
        replacementComponent: mockMappedComponent,
      };
      expect(serviceSpy).toHaveBeenCalledWith(estimateId, expectedRequestData);

      expect(successToastSpy).toHaveBeenCalledTimes(1);
      expect(successToastSpy).toHaveBeenCalledWith('Successfully replaced item(s)');
    });

    it('should dispatch estimateTakeoffError action on duplicate when there is an error thrown by estimateItemService.replaceEstimateLineItem()', () => {
      const estimateId: string = 'estimateId';
      const itemToReplace: EstimateLineItem = {
        ...mockLineItem,
        estimateId: estimateId,
        itemDescription: 'itemToReplace',
      };
      const selectedLineItem: EstimateLineItem = {
        ...mockLineItem,
        estimateId: estimateId,
        itemDescription: 'selectedLineItem',
      };
      const isReplaceAllEnabled: boolean = true;

      const estimateLineItemMapper = TestBed.inject(EstimateLineItemMapper);
      jest.spyOn(estimateLineItemMapper, 'mapToComponentDefinition').mockReturnValue(mockMappedComponent);

      actions$.next(
        EstimateTakeoffActions.replaceEstimateLineItem({
          estimateId,
          itemToReplace,
          selectedLineItem,
          isReplaceAllEnabled,
        })
      );
      const estimateItemService = TestBed.inject(EstimateLineItemService);

      const errorMessage = { message: '500 Server error', status: 500 };
      jest.spyOn(estimateItemService, 'replaceEstimateLineItem').mockReturnValue(throwError(errorMessage));

      const translocoService = TestBed.inject(TranslocoService);

      jest
        .spyOn(translocoService, 'translate')
        .mockImplementation((args) => 'estimateTakeoffFeature.replaceItem.failedReplace')
        .mockReturnValue('Failed to replace item(s)');

      const toastServiceStub = TestBed.inject(ToastService);
      const toastSpy = jest.spyOn(toastServiceStub, 'error');

      const effect = TestBed.inject(EstimateTakeoffEffects);

      const emits = [];
      effect.replaceEstimateLineItem$.subscribe((action) => emits.push(action));

      expect(emits[0]).toEqual(EstimateTakeoffActions.estimateTakeoffError());

      expect(toastSpy).toHaveBeenCalledTimes(1);
      expect(toastSpy).toHaveBeenCalledWith('Failed to replace item(s)');
    });
  });

  describe('getItemsByAnnotationGroupIds$', () => {
    it('should call getItemsByAnnotationGroupIds() method and dispatch itemsLoadedSuccess() action when there are no errors', () => {
      const lineItemsServerResponse: EstimateLineItem[] = [
        <any>{ id: '12345', itemDescription: 'item1', estimateId: '1', annotationGroupId: 'annotationGroup1' },
        { id: '67890', itemDescription: 'bend1', estimateId: '1', annotationGroupId: 'annotationGroup1' },
        { id: '6580', itemDescription: 'bend2', estimateId: '1', annotationGroupId: 'annotationGroup1' },
      ];
      const annotationGroupIds = ['annotationGroup1'];
      const selectedItems = [{ id: '485', itemDescription: 'item2', estimateId: '1' }];
      actions$.next(EstimateTakeoffActions.getItemsByAnnotationGroupIds({ annotationGroupIds, estimateId: '1' }));

      const selectedItemsSignalService = TestBed.inject(SelectedItemsSignalService);
      selectedItemsSignalService.getSelectedItems = jest.fn().mockReturnValue(selectedItems);

      const estimateItemService = TestBed.inject(EstimateLineItemService);
      estimateItemService.getItemsByAnnotationGroupIds = jest.fn().mockReturnValue(of(lineItemsServerResponse));

      const effect = TestBed.inject(EstimateTakeoffEffects);

      const emits = [];
      effect.getItemsByAnnotationGroupIds$.subscribe((action) => emits.push(action));

      expect(selectedItemsSignalService.getSelectedItems).toHaveBeenCalled();
      expect(selectedItemsSignalService.setSelectedItems).toHaveBeenCalledWith([
        <any>{ id: '485', itemDescription: 'item2', estimateId: '1' },
        { id: '12345', itemDescription: 'item1', estimateId: '1', annotationGroupId: 'annotationGroup1' },
        { id: '67890', itemDescription: 'bend1', estimateId: '1', annotationGroupId: 'annotationGroup1' },
        { id: '6580', itemDescription: 'bend2', estimateId: '1', annotationGroupId: 'annotationGroup1' },
      ]);
      expect(emits[0]).toEqual(EstimateTakeoffActions.typicalItemsLoadedSuccess());
    });

    it('should preserve labor from in-memory annotated items and only add new server items not already in memory', () => {
      const annotatedItemInMemory: EstimateLineItem = <any>{
        id: 'annotated-item-1',
        itemDescription: 'annotated pipe',
        estimateId: '1',
        annotationGroupId: 'group1',
        labor: 5,
        laborTotal: 50,
        laborQuantity: 2,
      };
      const serverReturnedExistingItem: EstimateLineItem = <any>{
        id: 'annotated-item-1',
        itemDescription: 'annotated pipe',
        estimateId: '1',
        annotationGroupId: 'group1',
        labor: 0,
        laborTotal: 0,
        laborQuantity: 0,
      };
      const newServerItem: EstimateLineItem = <any>{
        id: 'new-server-item',
        itemDescription: 'fitting',
        estimateId: '1',
        annotationGroupId: 'group1',
        labor: 3,
        laborTotal: 30,
        laborQuantity: 1,
      };
      const lineItemsServerResponse = [serverReturnedExistingItem, newServerItem];
      const annotationGroupIds = ['group1'];

      const selectedItemsSignalService = TestBed.inject(SelectedItemsSignalService);
      selectedItemsSignalService.getSelectedItems = jest.fn().mockReturnValue([annotatedItemInMemory]);

      const estimateItemService = TestBed.inject(EstimateLineItemService);
      estimateItemService.getItemsByAnnotationGroupIds = jest.fn().mockReturnValue(of(lineItemsServerResponse));

      const effect = TestBed.inject(EstimateTakeoffEffects);

      const emits = [];
      effect.getItemsByAnnotationGroupIds$.subscribe((action) => emits.push(action));

      actions$.next(EstimateTakeoffActions.getItemsByAnnotationGroupIds({ annotationGroupIds, estimateId: '1' }));

      expect(selectedItemsSignalService.setSelectedItems).toHaveBeenCalledWith([
        annotatedItemInMemory,
        newServerItem,
      ]);
      expect(emits[0]).toEqual(EstimateTakeoffActions.typicalItemsLoadedSuccess());
    });

    it('should dispatch estimateTakeoffError action and show error message on getItemsByAnnotationGroupIds when there is an error thrown by estimateItemService.getItemsByAnnotationGroupIds()', () => {
      const annotationGroupIds = ['annotationGroup1'];
      const estimateId = 'estimate-id-1';
      actions$.next(EstimateTakeoffActions.getItemsByAnnotationGroupIds({ annotationGroupIds, estimateId }));

      const selectedItemsSignalService = TestBed.inject(SelectedItemsSignalService);
      selectedItemsSignalService.getSelectedItems = jest.fn().mockReturnValue([]);

      const errorMessage = { message: '500 Server error', status: 500 };
      const estimateItemService = TestBed.inject(EstimateLineItemService);
      jest.spyOn(estimateItemService, 'getItemsByAnnotationGroupIds').mockReturnValue(throwError(() => errorMessage));

      const translocoService = TestBed.inject(TranslocoService);
      jest
        .spyOn(translocoService, 'translate')
        .mockImplementation((args) => 'estimateTakeoffFeature.insertItem.failedCreateTypical')
        .mockReturnValue('Failed to create typical');

      const toastServiceStub = TestBed.inject(ToastService);
      const toastSpy = jest.spyOn(toastServiceStub, 'error');

      const effect = TestBed.inject(EstimateTakeoffEffects);

      const emits = [];
      effect.getItemsByAnnotationGroupIds$.subscribe((action) => emits.push(action));

      expect(emits[0]).toEqual(EstimateTakeoffActions.estimateTakeoffError());
      expect(toastSpy).toHaveBeenCalledTimes(1);
      expect(toastSpy).toHaveBeenCalledWith('Failed to create typical');
    });
  });

  describe('loadItems$', () => {
    it('should dispatch itemsLoadedSuccess() action when there are no items with annotations selected', () => {
      const selectedItems: EstimateLineItem[] = [
        <any>{ id: '12345', itemDescription: 'item1', estimateId: '1' },
        { id: '485', itemDescription: 'item2', estimateId: '1' },
      ];

      actions$.next(EstimateTakeoffActions.loadItemsForTypicalDialog({ selectedItems }));

      const selectedItemsSignalService = TestBed.inject(SelectedItemsSignalService);
      selectedItemsSignalService.setSelectedItems = jest.fn();

      const effect = TestBed.inject(EstimateTakeoffEffects);

      const emits = [];
      effect.loadItemsForTypicalDialog$.subscribe((action) => emits.push(action));

      expect(selectedItemsSignalService.setSelectedItems).toHaveBeenCalledWith([
        <any>{ id: '12345', itemDescription: 'item1', estimateId: '1' },
        { id: '485', itemDescription: 'item2', estimateId: '1' },
      ]);
      expect(emits[0]).toEqual(EstimateTakeoffActions.typicalItemsLoadedSuccess());
    });

    it('should dispatch getItemsByAnnotationGroupIds() action when there are items with annotations selected', () => {
      const selectedItems: EstimateLineItem[] = [
        <any>{ id: '12345', itemDescription: 'item1', estimateId: '1' },
        { id: '485', itemDescription: 'item2', estimateId: '1', annotationGroupId: 'annotationGroup1' },
      ];

      actions$.next(EstimateTakeoffActions.loadItemsForTypicalDialog({ selectedItems }));

      const selectedItemsSignalService = TestBed.inject(SelectedItemsSignalService);
      selectedItemsSignalService.setSelectedItems = jest.fn();

      const effect = TestBed.inject(EstimateTakeoffEffects);

      const emits = [];
      effect.loadItemsForTypicalDialog$.subscribe((action) => emits.push(action));

      expect(selectedItemsSignalService.setSelectedItems).toHaveBeenCalledWith([
        <any>{ id: '12345', itemDescription: 'item1', estimateId: '1' },
        { id: '485', itemDescription: 'item2', estimateId: '1', annotationGroupId: 'annotationGroup1' },
      ]);
      expect(emits[0]).toEqual(
        EstimateTakeoffActions.getItemsByAnnotationGroupIds({
          annotationGroupIds: ['annotationGroup1'],
          estimateId: '1',
        })
      );
    });
  });

  describe('loadItemsForTypicalDialog$', () => {
    it('should dispatch estimateTakeoffError action and show error message when error occurs', () => {
      const selectedItems = [
        {
          ...mockLineItem,
          id: '12345',
          itemDescription: 'test item',
        },
      ];

      actions$.next(EstimateTakeoffActions.loadItemsForTypicalDialog({ selectedItems }));

      const translocoService = TestBed.inject(TranslocoService);
      jest
        .spyOn(translocoService, 'translate')
        .mockImplementation((args) => 'estimateTakeoffFeature.insertItem.failedCreateTypical')
        .mockReturnValue('Failed to create typical');

      const toastServiceStub = TestBed.inject(ToastService);
      const toastSpy = jest.spyOn(toastServiceStub, 'error');

      const errorMessage = { message: 'Internal error', status: 500 };
      const selectedItemsSignalService = TestBed.inject(SelectedItemsSignalService);
      jest.spyOn(selectedItemsSignalService, 'setSelectedItems').mockImplementation(() => {
        throw errorMessage;
      });

      const effect = TestBed.inject(EstimateTakeoffEffects);

      const emits = [];
      effect.loadItemsForTypicalDialog$.subscribe((action) => emits.push(action));

      expect(emits[0]).toEqual(EstimateTakeoffActions.estimateTakeoffError());
      expect(toastSpy).toHaveBeenCalledTimes(1);
      expect(toastSpy).toHaveBeenCalledWith('Failed to create typical');
    });
  });

  describe('itemsLoadedSuccess$', () => {
    it('should navigate to takeoff-typicals', () => {
      actions$.next(EstimateTakeoffActions.typicalItemsLoadedSuccess());

      const router = TestBed.inject(Router);
      const routerSpy = jest.spyOn(router, 'navigate');

      const effect = TestBed.inject(EstimateTakeoffEffects);

      const emits = [];
      effect.typicalItemsLoadedSuccess$.subscribe((action) => emits.push(action));

      expect(routerSpy).toHaveBeenCalledWith([{ outlets: { aux: 'takeoff-typicals' } }]);
      expect(routerSpy).toHaveBeenCalledTimes(1);
    });
  });

  describe('updateEstimateLineItemsWbs$', () => {
    it('should call updateEstimateLineItemsWbs() method and dispatch updateEstimateLineItemsWbsSuccess() action when service result is valid', () => {
      const wbsUpdateRequest: WbsUpdate = {
        estimateId: 'test-estimate-id',
        lineIds: ['line1', 'line2', 'line3'],
        workBreakdown1: { value: 'WBS1', action: WbsUpdateAction.Set },
        workBreakdown2: { value: 'WBS2', action: WbsUpdateAction.Set },
        workBreakdown3: { value: 'WBS3', action: WbsUpdateAction.Set },
        workBreakdown4: { value: 'WBS4', action: WbsUpdateAction.Set },
      } as WbsUpdate;

      const estimateItemService = TestBed.inject(EstimateLineItemService);
      const serviceSpy = jest.spyOn(estimateItemService, 'updateEstimateLineItemsWbs').mockReturnValue(of(true));
      const toastServiceStub = TestBed.inject(ToastService);
      const updateToastSpy = jest.spyOn(toastServiceStub, 'success');

      actions$.next(EstimateTakeoffActions.updateEstimateLineItemsWbs({ wbsUpdateRequest }));
      const effect = TestBed.inject(EstimateTakeoffEffects);

      const emits = [];
      effect.updateEstimateLineItemsWbs$.subscribe((action) => emits.push(action));
      expect(emits[0]).toEqual(
        EstimateTakeoffActions.updateEstimateLineItemsWbsSuccess({ lineIds: wbsUpdateRequest.lineIds })
      );

      expect(serviceSpy).toHaveBeenCalledTimes(1);
      expect(serviceSpy).toHaveBeenCalledWith(wbsUpdateRequest);
      expect(updateToastSpy).toHaveBeenCalledTimes(1);
    });

    it('should dispatch estimateTakeoffError action when there is an error thrown by estimateItemService.updateEstimateLineItemsWbs()', () => {
      const wbsUpdateRequest: WbsUpdate = {
        estimateId: 'test-estimate-id',
        lineIds: ['line1', 'line2', 'line3'],
        workBreakdown1: { value: 'WBS1', action: WbsUpdateAction.Set },
        workBreakdown2: { value: 'WBS2', action: WbsUpdateAction.Set },
        workBreakdown3: { value: 'WBS3', action: WbsUpdateAction.Set },
        workBreakdown4: { value: 'WBS4', action: WbsUpdateAction.Set },
      } as WbsUpdate;

      const estimateItemService = TestBed.inject(EstimateLineItemService);
      const errorMessage = { message: 'Server error', status: 500 };
      jest.spyOn(estimateItemService, 'updateEstimateLineItemsWbs').mockReturnValue(throwError(errorMessage));

      const toastServiceStub = TestBed.inject(ToastService);
      const errorToastSpy = jest.spyOn(toastServiceStub, 'error');

      actions$.next(EstimateTakeoffActions.updateEstimateLineItemsWbs({ wbsUpdateRequest }));
      const effect = TestBed.inject(EstimateTakeoffEffects);

      const emits = [];
      effect.updateEstimateLineItemsWbs$.subscribe((action) => emits.push(action));

      expect(emits[0]).toEqual(EstimateTakeoffActions.estimateTakeoffError());
      expect(errorToastSpy).toHaveBeenCalledTimes(1);
    });
  });

  describe('replaceAssembly$', () => {
    it('should call replaceAssembly() method and dispatch replaceAssemblySuccess() action when service result is valid', () => {
      const estimateId = 'estimateId-123';
      const assemblyToReplace: EstimateLineItem = {
        ...mockLineItem,
        id: 'assembly-id-1',
        estimateId: estimateId,
        itemId: 'old-item-id',
        itemDescription: 'Old Assembly',
        catalog: Catalog.Custom,
        isAssembly: true,
        assemblyType: AssemblyType.Count,
      };
      const childItem1: EstimateLineItem = {
        ...mockLineItem,
        id: 'child-1',
        itemId: 'child-item-1',
        itemDescription: 'Child Component 1',
      };
      const childItem2: EstimateLineItem = {
        ...mockLineItem,
        id: 'child-2',
        itemId: 'child-item-2',
        itemDescription: 'Child Component 2',
      };
      const selectedReplacementAssembly: EstimateLineItem = {
        ...mockLineItem,
        id: 'new-assembly-id',
        itemId: 'new-item-id',
        itemDescription: 'New Assembly',
        catalog: Catalog.Assemblies,
        assemblyType: AssemblyType.Count,
        isAssembly: true,
        children: [childItem1, childItem2],
      };
      const isReplaceAllEnabled = false;

      const mappedComponent1: NewAssemblyComponent = {
        catalog: Catalog.Custom,
        discountMultiplier: 1,
        itemDescription: 'Child Component 1',
        itemId: 'child-item-1',
        labor: 1,
        laborQuantity: 1,
        measureType: ItemMeasureType.Count,
        netPrice: 0,
        origin: Origin.Manual,
        priceQuantity: 1,
        unitPrice: 1,
        calculationBaseType: CalculationBaseType.Count,
        itemFrequency: 0,
        itemQuantity: 0,
      };
      const mappedComponent2: NewAssemblyComponent = {
        catalog: Catalog.Custom,
        discountMultiplier: 1,
        itemDescription: 'Child Component 2',
        itemId: 'child-item-2',
        labor: 1,
        laborQuantity: 1,
        measureType: ItemMeasureType.Count,
        netPrice: 0,
        origin: Origin.Manual,
        priceQuantity: 1,
        unitPrice: 1,
        calculationBaseType: CalculationBaseType.Count,
        itemFrequency: 0,
        itemQuantity: 0,
      };

      const estimateItemService = TestBed.inject(EstimateLineItemService);
      const estimateLineItemMapper = TestBed.inject(EstimateLineItemMapper);

      const mapperSpy = jest
        .spyOn(estimateLineItemMapper, 'mapToNewAssemblyComponent')
        .mockReturnValueOnce(mappedComponent1)
        .mockReturnValueOnce(mappedComponent2);

      const serviceSpy = jest.spyOn(estimateItemService, 'replaceAssembly').mockReturnValue(
        of({
          assemblyHeaderIds: ['assembly-id-1'],
        })
      );

      const toastServiceStub = TestBed.inject(ToastService);
      const toastSuccessSpy = jest.spyOn(toastServiceStub, 'success');

      actions$.next(
        EstimateTakeoffActions.replaceAssembly({
          estimateId,
          assemblyToReplace,
          selectedReplacementAssembly,
          isReplaceAllEnabled,
        })
      );

      const effect = TestBed.inject(EstimateTakeoffEffects);

      const emits = [];
      effect.replaceAssembly$.subscribe((action) => emits.push(action));

      expect(emits[0]).toEqual(
        EstimateTakeoffActions.replaceAssemblySuccess({
          newDescription: selectedReplacementAssembly.itemDescription,
          takeoffIds: ['assembly-id-1'],
        })
      );

      expect(mapperSpy).toHaveBeenCalledTimes(2);
      expect(mapperSpy).toHaveBeenNthCalledWith(1, childItem1);
      expect(mapperSpy).toHaveBeenNthCalledWith(2, childItem2);

      expect(serviceSpy).toHaveBeenCalledTimes(1);
      expect(serviceSpy).toHaveBeenCalledWith({
        estimateId: estimateId,
        body: {
          lineItemId: 'assembly-id-1',
          replaceAll: false,
          replacementAssembly: {
            description: 'New Assembly',
            itemId: 'new-item-id',
            catalog: Catalog.Assemblies,
            assemblyType: AssemblyType.Count,
            components: [mappedComponent1, mappedComponent2],
          },
        },
      });

      expect(toastSuccessSpy).toHaveBeenCalledTimes(1);
    });

    it('should dispatch estimateTakeoffError action when there is an error thrown by estimateItemService.replaceAssembly()', () => {
      const estimateId = 'estimateId-789';
      const assemblyToReplace: EstimateLineItem = {
        ...mockLineItem,
        id: 'assembly-id-3',
        estimateId: estimateId,
        itemId: 'old-item-id-3',
        itemDescription: 'Old Assembly 3',
        isAssembly: true,
        assemblyType: AssemblyType.Length,
      };
      const childItem: EstimateLineItem = {
        ...mockLineItem,
        id: 'child-1',
        itemId: 'child-item-1',
        itemDescription: 'Child Component',
      };
      const selectedReplacementAssembly: EstimateLineItem = {
        ...mockLineItem,
        id: 'new-assembly-id-3',
        itemId: 'new-item-id-3',
        itemDescription: 'New Assembly 3',
        assemblyType: AssemblyType.Length,
        isAssembly: true,
        children: [childItem],
      };
      const isReplaceAllEnabled = false;

      const mappedComponent: NewAssemblyComponent = {
        catalog: Catalog.Custom,
        discountMultiplier: 1,
        itemDescription: 'Child Component',
        itemId: 'child-item-1',
        labor: 1,
        laborQuantity: 1,
        measureType: ItemMeasureType.Length,
        netPrice: 0,
        origin: Origin.Manual,
        priceQuantity: 1,
        unitPrice: 1,
        calculationBaseType: CalculationBaseType.Length,
        itemFrequency: 0,
        itemQuantity: 0,
      };

      const estimateItemService = TestBed.inject(EstimateLineItemService);
      const estimateLineItemMapper = TestBed.inject(EstimateLineItemMapper);

      jest.spyOn(estimateLineItemMapper, 'mapToNewAssemblyComponent').mockReturnValue(mappedComponent);

      const errorMessage = { message: '500 Server error', status: 500 };
      jest.spyOn(estimateItemService, 'replaceAssembly').mockReturnValue(throwError(errorMessage));

      const translocoService = TestBed.inject(TranslocoService);
      jest
        .spyOn(translocoService, 'translate')
        .mockImplementation((key) => 'estimateTakeoffFeature.replaceAssembly.failedReplace')
        .mockReturnValue('Failed to replace assembly');

      const toastServiceStub = TestBed.inject(ToastService);
      const toastErrorSpy = jest.spyOn(toastServiceStub, 'error');

      actions$.next(
        EstimateTakeoffActions.replaceAssembly({
          estimateId,
          assemblyToReplace,
          selectedReplacementAssembly,
          isReplaceAllEnabled,
        })
      );

      const effect = TestBed.inject(EstimateTakeoffEffects);

      const emits = [];
      effect.replaceAssembly$.subscribe((action) => emits.push(action));

      expect(emits[0]).toEqual(EstimateTakeoffActions.estimateTakeoffError());
      expect(toastErrorSpy).toHaveBeenCalledTimes(1);
      expect(toastErrorSpy).toHaveBeenCalledWith('Failed to replace assembly');
    });
  });

  describe('replaceAssemblySuccess$', () => {
    it('should call updateDescriptionsByTakeoffIds() with correct parameters', () => {
      const takeoffIds = ['takeoff-1', 'takeoff-2', 'takeoff-3'];
      const newDescription = 'Updated Assembly Description';

      const annotationsApi = TestBed.inject(AnnotationsApi);
      const apiSpy = jest.spyOn(annotationsApi, 'updateDescriptionsByTakeoffIds');

      actions$.next(
        EstimateTakeoffActions.replaceAssemblySuccess({
          takeoffIds,
          newDescription,
        })
      );

      const effect = TestBed.inject(EstimateTakeoffEffects);

      const emits = [];
      effect.replaceAssemblySuccess$.subscribe((action) => emits.push(action));

      expect(apiSpy).toHaveBeenCalledTimes(1);
      expect(apiSpy).toHaveBeenCalledWith([
        {
          takeoffIds: takeoffIds,
          description: newDescription,
        },
      ]);
    });
  });

  describe('syncAnnotationDescriptionOnAssemblyEditSuccess$', () => {
    it('should call updateDescriptionsByTakeoffIds when action has valid id and description', () => {
      const annotationsApi = TestBed.inject(AnnotationsApi);
      const apiSpy = jest.spyOn(annotationsApi, 'updateDescriptionsByTakeoffIds');

      actions$.next(CoreTakeoffAction.takeoffEditSuccess({ id: 'takeoff-1', description: 'Updated Description' }));

      const effect = TestBed.inject(EstimateTakeoffEffects);
      effect.syncAnnotationDescriptionOnAssemblyEditSuccess$.subscribe();

      expect(apiSpy).toHaveBeenCalledTimes(1);
      expect(apiSpy).toHaveBeenCalledWith([
        {
          takeoffIds: ['takeoff-1'],
          description: 'Updated Description',
        },
      ]);
    });

    it('should not call updateDescriptionsByTakeoffIds when description is whitespace only', () => {
      const annotationsApi = TestBed.inject(AnnotationsApi);
      const apiSpy = jest.spyOn(annotationsApi, 'updateDescriptionsByTakeoffIds');

      actions$.next(CoreTakeoffAction.takeoffEditSuccess({ id: 'takeoff-1', description: '   ' }));

      const effect = TestBed.inject(EstimateTakeoffEffects);
      effect.syncAnnotationDescriptionOnAssemblyEditSuccess$.subscribe();

      expect(apiSpy).not.toHaveBeenCalled();
    });

    it('should not call updateDescriptionsByTakeoffIds when id is falsy', () => {
      const annotationsApi = TestBed.inject(AnnotationsApi);
      const apiSpy = jest.spyOn(annotationsApi, 'updateDescriptionsByTakeoffIds');

      actions$.next(CoreTakeoffAction.takeoffEditSuccess({ id: '', description: 'Valid Description' }));

      const effect = TestBed.inject(EstimateTakeoffEffects);
      effect.syncAnnotationDescriptionOnAssemblyEditSuccess$.subscribe();

      expect(apiSpy).not.toHaveBeenCalled();
    });
  });
});
