import { TestBed } from '@angular/core/testing';
import { Catalog } from '@hcworkspace/data-models/estimate-models';
import { AnnotationGroup } from '@hcworkspace/shared/estimating/annotations/model';
import { ToastService } from '@hcworkspace/shared/legacy/utils-common';
import { EstimateLineItem, Origin } from '@hcworkspace/takeoff/estimate/model';
import { TranslocoService, TranslocoTestingModule } from '@ngneat/transloco';
import { provideMockActions } from '@ngrx/effects/testing';
import { MockService } from 'ng-mocks';
import { EMPTY, of, ReplaySubject, throwError } from 'rxjs';
import { StateService } from '../application-services/state.service';
import { EstimateLineItemService } from '../services/estimate-line-item.service';
import * as EstimateTakeoffActions from './estimate-takeoff.actions';
import { EstimateTakeoffEffects } from './estimate-takeoff.effects';
import { EstimateTakeoffFacade } from './estimate-takeoff.facade';
import { SelectedItemsSignalService } from '../services/selected-items-signal.service';
import { Router } from '@angular/router';
import { TypicalsApi } from '@hcworkspace/hcui/typicals/api';
import { AssembliesTakeoffApi } from '@hcworkspace/hcui/takeoff/assemblies/api';

describe('EstimateTakeoffEffects', () => {
  let actions$: ReplaySubject<any>;
  let mockLineItem: EstimateLineItem;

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
    const estimateItemServiceStub = MockService(EstimateLineItemService, {
      updateEstimateLineItemQuantity() {
        return EMPTY;
      },
      createEstimateLineItem() {
        return EMPTY;
      },
      deleteEstimateLineItems() {
        return EMPTY;
      },
      updateEstimateItemsOnScaleChange() {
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
      }
    });

    const estimateTakeoffFacadeStub = MockService(EstimateTakeoffFacade, {
      selectedLineItem$: EMPTY,
    });

    const assembliesTakeoffApi = {
      getAssemblyContents() {}
    };

    const typicalApiStub = {
      getTypicalRowDetails(){}
    }

    const stateServiceStub = MockService(StateService, {});
    const toastServiceStub: ToastService = <any>{
      success(): any {},
      error(message: string) {},
    };

    const selectedItemsSignalService = MockService(SelectedItemsSignalService, {
      setSelectedItems: jest.fn(),
      getSelectedItems: jest.fn(),
      deleteSelectedItems: jest.fn(),
    });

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
        { provide: StateService, useValue: stateServiceStub },
        { provide: AssembliesTakeoffApi, useValue: assembliesTakeoffApi },
        { provide: SelectedItemsSignalService, useValue: selectedItemsSignalService },
        { provide: Router, useFactory: () => router },
        provideMockActions(() => actions$),
      ],
    });
  });

  it('should be created', () => {
    const effect = TestBed.inject(EstimateTakeoffEffects);
    expect(effect).toBeTruthy();
  });

  describe('duplicateEstimateLineItem$', () => {
    it('should call duplicateEstimateLineItem() method and dispatch duplicateEstimateLineItemSuccess() action when service result is valid', () => {
      const lineItem: EstimateLineItem = <EstimateLineItem>{ id: '100', itemDescription: 'itemDescription' };
      const estimateItemService = TestBed.inject(EstimateLineItemService);
      const serviceSpy = jest.spyOn(estimateItemService, 'duplicateEstimateLineItem').mockReturnValue(of(lineItem));

      const toastServiceStub = TestBed.inject(ToastService);
      const successToastSpy = jest.spyOn(toastServiceStub, 'success');

      actions$.next(EstimateTakeoffActions.duplicateEstimateLineItem({ lineItem }));
      const effect = TestBed.inject(EstimateTakeoffEffects);

      const emits = [];
      effect.duplicateEstimateLineItem$.subscribe((action) => emits.push(action));
      expect(emits[0]).toEqual(EstimateTakeoffActions.duplicateEstimateLineItemSuccess({ lineItem }));

      expect(serviceSpy).toHaveBeenCalledTimes(1);
      expect(successToastSpy).toHaveBeenCalledTimes(1);
    });

    it('should dispatch estimateTakeoffError action on duplicate when there is an error thrown by estimateItemService.duplicateEstimateLineItem()', (done) => {
      actions$.next(
        EstimateTakeoffActions.duplicateEstimateLineItem({
          lineItem: <EstimateLineItem>{ id: '12313', itemDescription: 'itemDescription' },
        })
      );
      const estimateItemService = TestBed.inject(EstimateLineItemService);

      const errorMessage = { message: '500 Server error', status: 500 };
      jest.spyOn(estimateItemService, 'duplicateEstimateLineItem').mockReturnValue(throwError(errorMessage));

      const toastServiceStub = TestBed.inject(ToastService);
      const toastSpy = jest.spyOn(toastServiceStub, 'error');

      const effect = TestBed.inject(EstimateTakeoffEffects);

      effect.duplicateEstimateLineItem$.subscribe((result) => {
        expect(toastSpy).toHaveBeenCalledTimes(1);
        expect(result).toEqual(EstimateTakeoffActions.estimateTakeoffError());
        done();
      });
    });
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
    it('should call createEstimateLineItem() method and dispatch createLineItemSuccess() action when service result is valid', () => {
      const estimateItem: EstimateLineItem = mockLineItem;
      const estimateItemService = TestBed.inject(EstimateLineItemService);
      const serviceSpy = jest.spyOn(estimateItemService, 'createEstimateLineItem').mockReturnValue(of(estimateItem));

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

    it('should dispatch estimateTakeoffError action when there is an error thrown by estimateItemService.createEstimateLineItem()', () => {
      actions$.next(EstimateTakeoffActions.createLineItem({ item: mockLineItem }));
      const estimateItemService = TestBed.inject(EstimateLineItemService);

      const errorMessage = { message: 'Server error', status: 500 };
      jest.spyOn(estimateItemService, 'createEstimateLineItem').mockReturnValue(throwError(errorMessage));

      const toastServiceStub = TestBed.inject(ToastService);
      const createToastSpy = jest.spyOn(toastServiceStub, 'error');

      const effect = TestBed.inject(EstimateTakeoffEffects);

      effect.createEstimateLineItem$.subscribe((result) => {
        expect(createToastSpy).toHaveBeenCalledTimes(1);
        expect(result).toEqual(EstimateTakeoffActions.estimateTakeoffError());
      });
    });

    it('should dispatch setLineItemDescriptionAlreadyExists action when there is an error thrown by estimateItemService.createEstimateLineItem()', () => {
      actions$.next(EstimateTakeoffActions.createLineItem({ item: mockLineItem }));
      const estimateItemService = TestBed.inject(EstimateLineItemService);

      const errorMessage = { message: 'Server error', status: 409 };
      jest.spyOn(estimateItemService, 'createEstimateLineItem').mockReturnValue(throwError(errorMessage));

      const toastServiceStub = TestBed.inject(ToastService);
      const createToastSpy = jest.spyOn(toastServiceStub, 'error');

      const effect = TestBed.inject(EstimateTakeoffEffects);

      effect.createEstimateLineItem$.subscribe((result) => {
        expect(createToastSpy).toHaveBeenCalledTimes(1);
        expect(result).toEqual(EstimateTakeoffActions.setIsLineItemDescriptionUniqueError({ isError: true }));
      });
    });

    it('should dispatch estimateTakeoffError action when there is an error thrown by estimateItemService.createEstimateLineItem() and is an asssembly', () => {
      actions$.next(EstimateTakeoffActions.createLineItem({ item: { ...mockLineItem, isAssembly: true } }));
      const estimateItemService = TestBed.inject(EstimateLineItemService);

      const errorMessage = { message: 'Server error', status: 500 };
      jest.spyOn(estimateItemService, 'createEstimateLineItem').mockReturnValue(throwError(errorMessage));

      const toastServiceStub = TestBed.inject(ToastService);
      const createToastSpy = jest.spyOn(toastServiceStub, 'error');

      const effect = TestBed.inject(EstimateTakeoffEffects);

      effect.createEstimateLineItem$.subscribe((result) => {
        expect(createToastSpy).toHaveBeenCalledTimes(1);
        expect(result).toEqual(EstimateTakeoffActions.estimateTakeoffError());
      });
    });
  });

  describe('getTypicalLineItemDetails$', () => {
    it('should call getTypicalRowDetails() method and dispatch expandedRowItemDetailsLoaded() action when service result is valid', () => {
      const typicalDefinition = {
        items: [mockLineItem],
        categoryName: 'test category',
      }
      const typicalsApi = TestBed.inject(TypicalsApi);
      const serviceSpy = jest.spyOn(typicalsApi, 'getTypicalRowDetails').mockReturnValue(of(<any>typicalDefinition));

      actions$.next(EstimateTakeoffActions.getTypicalLineItemDetails({ estimateId: "12345", typicalLineItemId: "5678" }));
      const effect = TestBed.inject(EstimateTakeoffEffects);

      const emits = [];
      effect.getTypicalLineItemDetails$.subscribe((action) => emits.push(action));
      expect(
        emits[0]).toEqual(EstimateTakeoffActions.expandedRowItemDetailsLoaded(
          { items:typicalDefinition.items, rowId: "5678", selectedWbsCategoryName: 'test category' }));

      expect(serviceSpy).toHaveBeenCalledTimes(1);
    });

    it('should call getAssemblyContents() method and dispatch an estimateTakeoffError() action when service throws an error', () => {
      const typicalsApi = TestBed.inject(TypicalsApi);
      const errorMessage = { message: 'Server error', status: 500 };
      const serviceSpy = jest.spyOn(typicalsApi, 'getTypicalRowDetails').mockReturnValue(throwError(errorMessage));

      actions$.next(EstimateTakeoffActions.getTypicalLineItemDetails({ estimateId: "12345", typicalLineItemId: "5678" }));
      const effect = TestBed.inject(EstimateTakeoffEffects);

      effect.getTypicalLineItemDetails$.subscribe((result) => {
        expect(result).toEqual(EstimateTakeoffActions.expandedRowItemDetailsError());
      });
    });
  });

  describe('getAssemblyLineItemDetails$', () => {
    it('should call getAssemblyContents() method and dispatch expandedRowItemDetailsLoaded() action when service result is valid', () => {
      const assemblyContents = [mockLineItem];
      const assembliesTakeoffApi = TestBed.inject(AssembliesTakeoffApi);
      const serviceSpy = jest.spyOn(assembliesTakeoffApi, 'getAssemblyContents').mockReturnValue(of(assemblyContents));


      actions$.next(EstimateTakeoffActions.getAssemblyLineItemDetails({ estimateId: "12345",assemblyLineItemId: "5678" }));
      const effect = TestBed.inject(EstimateTakeoffEffects);

      const emits = [];
      effect.getAssemblyLineItemDetails$.subscribe((action) => emits.push(action));
      expect(emits[0]).toEqual(EstimateTakeoffActions.expandedRowItemDetailsLoaded({ items:assemblyContents, rowId: "5678", selectedWbsCategoryName: '' }));

      expect(serviceSpy).toHaveBeenCalledTimes(1);
    });

    it('should call getAssemblyContents() method and dispatch an estimateTakeoffError() action when service throws an error', () => {
      const assembliesTakeoffApi = TestBed.inject(AssembliesTakeoffApi);
      const errorMessage = { message: 'Server error', status: 500 };
      jest.spyOn(assembliesTakeoffApi, 'getAssemblyContents').mockReturnValue(throwError(errorMessage));

      actions$.next(EstimateTakeoffActions.getAssemblyLineItemDetails({ estimateId: "12345",assemblyLineItemId: "5678" }));
      const effect = TestBed.inject(EstimateTakeoffEffects);

      effect.getAssemblyLineItemDetails$.subscribe((result) => {
        expect(result).toEqual(EstimateTakeoffActions.expandedRowItemDetailsError());
      });
    });
  });

  describe('deleteEstimateLineItems$', () => {
    it('should call deleteEstimateLineItems() service method and dispatch deleteLineItemSuccess() action when service result is valid', () => {
      const estimateItemService = TestBed.inject(EstimateLineItemService);
      const serviceSpy = jest.spyOn(estimateItemService, 'deleteEstimateLineItems').mockReturnValue(of(true));

      actions$.next(EstimateTakeoffActions.deleteLineItem({ itemId: '12345' }));
      const effect = TestBed.inject(EstimateTakeoffEffects);

      const emits = [];
      effect.deleteEstimateLineItem$.subscribe((action) => emits.push(action));

      expect(emits[0]).toEqual(EstimateTakeoffActions.deleteLineItemSuccess());
      expect(serviceSpy).toHaveBeenCalledWith(['12345']);
    });

    it('should dispatch estimateTakeoffError action when there is an error thrown by estimateItemService.deleteEstimateLineItems()', () => {
      const estimateItemService = TestBed.inject(EstimateLineItemService);
      const toastServiceStub = TestBed.inject(ToastService);
      const createToastSpy = jest.spyOn(toastServiceStub, 'error');

      const errorMessage = { message: 'Server error' };
      estimateItemService.deleteEstimateLineItems = jest
        .fn()
        .mockName('deleteEstimateLineItems')
        .mockReturnValue(throwError(errorMessage));

      const effect = TestBed.inject(EstimateTakeoffEffects);
      actions$.next(EstimateTakeoffActions.deleteLineItem({ itemId: '12345' }));

      const emits = [];
      effect.deleteEstimateLineItem$.subscribe((action) => emits.push(action));

      expect(emits[0]).toEqual(EstimateTakeoffActions.estimateTakeoffError());
      expect(createToastSpy).toHaveBeenCalled();
    });
  });

  describe('updateEstimateLineItemQuantity$', () => {
    it('should call updateEstimateLineItemQuantity() method and dispatch updateLineItemQuantitySuccess() action when service result is valid', () => {
      const estimateItem: EstimateLineItem = mockLineItem;
      const estimateItemService = TestBed.inject(EstimateLineItemService);
      const serviceSpy = jest.spyOn(estimateItemService, 'updateEstimateLineItemQuantity').mockReturnValue(of(true));

      const toastServiceStub = TestBed.inject(ToastService);
      const createToastSpy = jest.spyOn(toastServiceStub, 'success');

      actions$.next(EstimateTakeoffActions.updateLineItemQuantity({ itemId: '12345', quantity: 789 }));
      const effect = TestBed.inject(EstimateTakeoffEffects);

      const emits = [];
      effect.updateEstimateLineItemQuantity$.subscribe(
        (action) => emits.push(action),
        () => {}
      );

      expect(emits[0]).toEqual(EstimateTakeoffActions.updateLineItemQuantitySuccess());
      expect(serviceSpy).toHaveBeenCalledWith('12345', 789);
    });

    it('should dispatch estimateTakeoffError action when there is an error thrown by estimateItemService.updateEstimateLineItemQuantity()', () => {
      const estimateItemService = TestBed.inject(EstimateLineItemService);
      const toastServiceStub = TestBed.inject(ToastService);
      const createToastSpy = jest.spyOn(toastServiceStub, 'error');

      const errorMessage = { message: 'Server error' };
      estimateItemService.updateEstimateLineItemQuantity = jest
        .fn()
        .mockName('updateLineItemQuantity')
        .mockReturnValue(throwError(errorMessage));

      const effect = TestBed.inject(EstimateTakeoffEffects);
      actions$.next(EstimateTakeoffActions.updateLineItemQuantity({ itemId: '12345', quantity: 789 }));

      const emits = [];
      effect.updateEstimateLineItemQuantity$.subscribe(
        (action) => emits.push(action),
        () => {}
      );

      expect(emits[0]).toEqual(EstimateTakeoffActions.estimateTakeoffError());
      expect(createToastSpy).toHaveBeenCalled();
    });
  });

  describe('deleteLineItemsByAnnotationGroup$', () => {
    it('should call deleteEstimateLineItems() method and dispatch deleteLineItemsByAnnotationGroupSuccess when the service result is valid', () => {
      const stateService: StateService = TestBed.inject(StateService);
      const toastServiceStub = TestBed.inject(ToastService);

      const estimateItemService = TestBed.inject(EstimateLineItemService);
      const serviceSpy = jest.spyOn(estimateItemService, 'deleteEstimateLineItems').mockReturnValue(of(true));
      const createToastSpy = jest.spyOn(toastServiceStub, 'success');

      actions$.next(
        EstimateTakeoffActions.deleteLineItemsByAnnotationGroup({ itemIds: ['id1', 'id2'], fittingId: 'id' })
      );
      const effect = TestBed.inject(EstimateTakeoffEffects);

      const emits = [];
      effect.deleteLineItemsByAnnotationGroup$.subscribe(
        (action) => emits.push(action),
        () => {}
      );

      expect(emits[0]).toEqual(EstimateTakeoffActions.deleteLineItemsByAnnotationGroupSuccess({ fittingId: 'id' }));
      expect(createToastSpy).toHaveBeenCalledTimes(1);
      expect(serviceSpy).toHaveBeenCalledWith(['id1', 'id2']);
    });

    it('should dispatch estimateTakeoffError when there is an error thrown by estimateItemService.deleteEstimateLineItems()', () => {
      const stateService: StateService = TestBed.inject(StateService);
      const estimateItemService = TestBed.inject(EstimateLineItemService);
      const toastServiceStub = TestBed.inject(ToastService);
      const createToastSpy = jest.spyOn(toastServiceStub, 'error');

      const errorMessage = { message: 'Server error' };
      jest.spyOn(estimateItemService, 'deleteEstimateLineItems').mockReturnValue(throwError(errorMessage));
      const effect = TestBed.inject(EstimateTakeoffEffects);
      actions$.next(
        EstimateTakeoffActions.deleteLineItemsByAnnotationGroup({ itemIds: ['id1', 'id2'], fittingId: 'id' })
      );

      const emits = [];
      effect.deleteLineItemsByAnnotationGroup$.subscribe(
        (action) => emits.push(action),
        () => {}
      );

      expect(emits[0]).toEqual(EstimateTakeoffActions.estimateTakeoffError());
      expect(createToastSpy).toHaveBeenCalled();
    });
  });

  describe('updateLineItemQuantities$', () => {
    it('should call updateLineItemQuantities() method and dispatch updateLineItemQuantitiesSuccess() action when service result is valid', () => {
      const stateService: StateService = TestBed.inject(StateService);
      const estimateItemService = TestBed.inject(EstimateLineItemService);
      const serviceSpy = jest.spyOn(estimateItemService, 'updateLineItemQuantities').mockReturnValue(of(true));

      actions$.next(EstimateTakeoffActions.updateLineItemQuantities({ itemId: '12345', count: 7, length: 3 }));
      const effect = TestBed.inject(EstimateTakeoffEffects);

      const emits = [];
      effect.updateLineItemQuantities$.subscribe(
        (action) => emits.push(action),
        () => {}
      );

      expect(emits[0]).toEqual(EstimateTakeoffActions.updateLineItemQuantitiesSuccess({lineItemId: '12345'}));
      expect(serviceSpy).toHaveBeenCalledWith('12345', 7, 3);
    });

    it('should dispatch estimateTakeoffError action when there is an error thrown by estimateItemService.updateLineItemQuantities()', () => {
      const stateService: StateService = TestBed.inject(StateService);
      const estimateItemService = TestBed.inject(EstimateLineItemService);
      const toastServiceStub = TestBed.inject(ToastService);
      const createToastSpy = jest.spyOn(toastServiceStub, 'error');

      const errorMessage = { message: 'Server error' };
      estimateItemService.updateLineItemQuantities = jest
        .fn()
        .mockName('updateLineItemQuantity')
        .mockReturnValue(throwError(errorMessage));

      const effect = TestBed.inject(EstimateTakeoffEffects);
      actions$.next(EstimateTakeoffActions.updateLineItemQuantities({ itemId: '12345', count: 7, length: 3 }));

      const emits = [];
      effect.updateLineItemQuantities$.subscribe(
        (action) => emits.push(action),
        () => {}
      );

      expect(emits[0]).toEqual(EstimateTakeoffActions.estimateTakeoffError());
      expect(createToastSpy).toHaveBeenCalled();
    });
  });

  describe('deleteLineItemsByAnnotations$', () => {
    it('should call deleteEstimateLineItems() method and dispatch deleteLineItemsSuccess when the service result is valid', () => {
      const stateService: StateService = TestBed.inject(StateService);

      const estimateItemService = TestBed.inject(EstimateLineItemService);
      const serviceSpy = jest.spyOn(estimateItemService, 'deleteEstimateLineItems').mockReturnValue(of(true));

      const annotationGroup = {
        id: 'test-group-id',
        estimateLineItemId: 'test-takeoff-id',
        annotations: [],
      } as AnnotationGroup;

      const annotationDetails = {
        annotationGroup: annotationGroup,
        countedCount: 5,
        countedLength: 2,
      };

      actions$.next(
        EstimateTakeoffActions.deleteLineItemsByAnnotations({
          itemIds: ['id1', 'id2'],
          annotationDetails: annotationDetails,
        })
      );
      const effect = TestBed.inject(EstimateTakeoffEffects);

      const emits = [];
      effect.deleteLineItemsByAnnotations$.subscribe(
        (action) => emits.push(action),
        () => {}
      );

      expect(emits[0]).toEqual(
        EstimateTakeoffActions.deleteLineItemsByAnnotationsSuccess({ annotationDetails: annotationDetails })
      );
      expect(serviceSpy).toHaveBeenCalledWith(['id1', 'id2']);
    });

    it('should dispatch estimateTakeoffError when there is an error thrown by estimateItemService.deleteEstimateLineItems()', () => {
      const stateService: StateService = TestBed.inject(StateService);
      const estimateItemService = TestBed.inject(EstimateLineItemService);
      const toastServiceStub = TestBed.inject(ToastService);
      const createToastSpy = jest.spyOn(toastServiceStub, 'error');

      const errorMessage = { message: 'Server error' };
      jest.spyOn(estimateItemService, 'deleteEstimateLineItems').mockReturnValue(throwError(errorMessage));

      const annotationDetails = {
        annotationGroup: {} as AnnotationGroup,
        countedCount: 5,
        countedLength: 2,
      };

      const effect = TestBed.inject(EstimateTakeoffEffects);
      actions$.next(
        EstimateTakeoffActions.deleteLineItemsByAnnotations({
          itemIds: ['id1', 'id2'],
          annotationDetails: annotationDetails,
        })
      );

      const emits = [];
      effect.deleteLineItemsByAnnotations$.subscribe(
        (action) => emits.push(action),
        () => {}
      );

      expect(emits[0]).toEqual(EstimateTakeoffActions.estimateTakeoffError());
      expect(createToastSpy).toHaveBeenCalled();
    });
  });

  describe('replaceEstimateLineItem$', () => {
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
      const isReplaceAllEnabled: boolean = true;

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

      expect(serviceSpy).toHaveBeenCalledTimes(1);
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
      const lineItemsServerResponse: EstimateLineItem[] = [<any>
        { id: '12345', itemDescription: 'item1', estimateId: '1', annotationGroupId:'annotationGroup1' },
        { id: '67890', itemDescription: 'bend1', estimateId: '1', annotationGroupId:'annotationGroup1' },
        { id: '6580', itemDescription: 'bend2', estimateId: '1', annotationGroupId:'annotationGroup1' },
      ];
      const annotationGroupIds = ['annotationGroup1'];
      const selectedItems = [{ id: '485', itemDescription: 'item2', estimateId: '1' }];
      actions$.next(EstimateTakeoffActions.getItemsByAnnotationGroupIds({annotationGroupIds}));

      const selectedItemsSignalService = TestBed.inject(SelectedItemsSignalService);
      selectedItemsSignalService.getSelectedItems = jest.fn().mockReturnValue(selectedItems);

      const estimateItemService = TestBed.inject(EstimateLineItemService);
      estimateItemService.getItemsByAnnotationGroupIds = jest.fn().mockReturnValue(of(lineItemsServerResponse));

      const effect = TestBed.inject(EstimateTakeoffEffects);

      const emits = [];
      effect.getItemsByAnnotationGroupIds$.subscribe((action) => emits.push(action));

      expect(selectedItemsSignalService.getSelectedItems).toHaveBeenCalled();
      expect(selectedItemsSignalService.setSelectedItems).toHaveBeenCalledWith([<any>
        { id: '485', itemDescription: 'item2', estimateId: '1' },
        { id: '12345', itemDescription: 'item1', estimateId: '1', annotationGroupId:'annotationGroup1' },
        { id: '67890', itemDescription: 'bend1', estimateId: '1', annotationGroupId:'annotationGroup1' },
        { id: '6580', itemDescription: 'bend2', estimateId: '1', annotationGroupId:'annotationGroup1'},
      ]);
      expect(emits[0]).toEqual(EstimateTakeoffActions.typicalItemsLoadedSuccess());
    });

    it('should dispatch estimateTakeoffError action and show error message on getItemsByAnnotationGroupIds when there is an error thrown by estimateItemService.getItemsByAnnotationGroupIds()', () => {
      const annotationGroupIds = ['annotationGroup1'];
      actions$.next(EstimateTakeoffActions.getItemsByAnnotationGroupIds({annotationGroupIds}));

      const selectedItemsSignalService = TestBed.inject(SelectedItemsSignalService);
      selectedItemsSignalService.getSelectedItems = jest.fn().mockReturnValue([]);

      const errorMessage =  { message: '500 Server error', status: 500 };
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
      ]);
      expect(emits[0]).toEqual(EstimateTakeoffActions.getItemsByAnnotationGroupIds({ annotationGroupIds: ['annotationGroup1'] }));
    });
  });

  describe('loadItemsForTypicalDialog$', () => {
    it('should dispatch estimateTakeoffError action and show error message when error occurs', () => {
      const selectedItems = [{
        ...mockLineItem,
        id: '12345',
        itemDescription: 'test item'
      }];

      actions$.next(EstimateTakeoffActions.loadItemsForTypicalDialog({ selectedItems }));

      const translocoService = TestBed.inject(TranslocoService);
      jest
        .spyOn(translocoService, 'translate')
        .mockImplementation((args) => 'estimateTakeoffFeature.insertItem.failedCreateTypical')
        .mockReturnValue('Failed to create typical');

      const toastServiceStub = TestBed.inject(ToastService);
      const toastSpy = jest.spyOn(toastServiceStub, 'error');

      const errorMessage =  { message: 'Internal error', status: 500 };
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
});