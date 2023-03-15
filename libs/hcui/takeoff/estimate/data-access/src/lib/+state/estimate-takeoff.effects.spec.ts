import { EstimateLineItemService } from '../services/estimate-line-item.service';
import { TestBed } from '@angular/core/testing';
import { EMPTY, of, ReplaySubject, throwError } from 'rxjs';
import { provideMockActions } from '@ngrx/effects/testing';
import { EstimateTakeoffEffects } from './estimate-takeoff.effects';
import * as EstimateTakeoffActions from './estimate-takeoff.actions';
import { TranslocoService, TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { ToastService } from '@hcworkspace/shared/legacy/utils-common';
import { EstimateTakeoffFacade } from './estimate-takeoff.facade';
import { MockService } from 'ng-mocks';
import { StateService } from '../application-services/state.service';
import { AnnotationGroup } from '@hcworkspace/shared/estimating/annotations/model';
import { EstimateLineItem } from '@hcworkspace/takeoff/estimate/model';

describe('EstimateTakeoffEffects', () => {
  let actions$: ReplaySubject<any>;

  beforeEach(() => {
    actions$ = new ReplaySubject(1);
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
    });

    const estimateTakeoffFacadeStub = MockService(EstimateTakeoffFacade, {
      selectedLineItem$: EMPTY,
    });

    const stateServiceStub = MockService(StateService, {
    });
    const toastServiceStub: ToastService = <any>{
      success(): any {},
      error(message: string) {},
    };

    TestBed.configureTestingModule({
      imports: [TranslocoTestingModule],
      providers: [
        EstimateTakeoffEffects,
        { provide: EstimateLineItemService, useFactory: () => estimateItemServiceStub },
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
        { provide: ToastService, useFactory: () => toastServiceStub },
        { provide: EstimateTakeoffFacade, useValue: estimateTakeoffFacadeStub },
        { provide: StateService, useValue: stateServiceStub },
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
      const serviceSpy = spyOn(estimateItemService, 'duplicateEstimateLineItem').and.returnValue(of(lineItem));

      const toastServiceStub = TestBed.inject(ToastService);
      const successToastSpy = spyOn(toastServiceStub, 'success');

      actions$.next(EstimateTakeoffActions.duplicateEstimateLineItem({ lineItem }));
      const effect = TestBed.inject(EstimateTakeoffEffects);

      const emits = [];
      effect.duplicateEstimateLineItem$.subscribe((action) => emits.push(action));
      expect(emits[0]).toEqual(EstimateTakeoffActions.duplicateEstimateLineItemSuccess({ lineItem }));

      expect(serviceSpy).toHaveBeenCalledTimes(1);
      expect(successToastSpy).toHaveBeenCalledTimes(1);
    });

    it('should dispatch estimateTakeoffError action on duplicate when there is an error thrown by estimateItemService.duplicateEstimateLineItem()', () => {
      actions$.next(
        EstimateTakeoffActions.duplicateEstimateLineItem({
          lineItem: <EstimateLineItem>{ id: '12313', itemDescription: 'itemDescription' },
        })
      );
      const estimateItemService = TestBed.inject(EstimateLineItemService);

      const errorMessage = { message: '500 Server error', status: 500 };
      spyOn(estimateItemService, 'duplicateEstimateLineItem').and.returnValue(throwError(errorMessage));

      const toastServiceStub = TestBed.inject(ToastService);
      const toastSpy = spyOn(toastServiceStub, 'error');

      const effect = TestBed.inject(EstimateTakeoffEffects);

      effect.duplicateEstimateLineItem$.subscribe((result) => {
        expect(toastSpy).toHaveBeenCalledTimes(1);
        expect(result).toEqual(EstimateTakeoffActions.estimateTakeoffError());
      });
    });
  });

  describe('createEstimateLineItem$', () => {
    it('should call createEstimateLineItem() method and dispatch createLineItemSuccess() action when service result is valid', () => {
      const estimateItem: EstimateLineItem = <any>{ id: '1' };
      const estimateItemService = TestBed.inject(EstimateLineItemService);
      const serviceSpy = spyOn(estimateItemService, 'createEstimateLineItem').and.returnValue(of(estimateItem));

      const toastServiceStub = TestBed.inject(ToastService);
      const createToastSpy = spyOn(toastServiceStub, 'success');

      actions$.next(EstimateTakeoffActions.createLineItem({ item: estimateItem }));
      const effect = TestBed.inject(EstimateTakeoffEffects);

      const emits = [];
      effect.createEstimateLineItem$.subscribe((action) => emits.push(action));
      expect(emits[0]).toEqual(EstimateTakeoffActions.createLineItemSuccess({ item: estimateItem }));

      expect(serviceSpy).toHaveBeenCalledTimes(1);
      expect(createToastSpy).toHaveBeenCalledTimes(1);
    });

    it('should dispatch estimateTakeoffError action when there is an error thrown by estimateItemService.createEstimateLineItem()', () => {
      actions$.next(EstimateTakeoffActions.createLineItem({ item: <any>{} }));
      const estimateItemService = TestBed.inject(EstimateLineItemService);

      const errorMessage = { message: 'Server error', status: 500 };
      spyOn(estimateItemService, 'createEstimateLineItem').and.returnValue(throwError(errorMessage));

      const toastServiceStub = TestBed.inject(ToastService);
      const createToastSpy = spyOn(toastServiceStub, 'error');

      const effect = TestBed.inject(EstimateTakeoffEffects);

      effect.createEstimateLineItem$.subscribe((result) => {
        expect(createToastSpy).toHaveBeenCalledTimes(1);
        expect(result).toEqual(EstimateTakeoffActions.estimateTakeoffError());
      });
    });

    it('should dispatch setLineItemDescriptionAlreadyExists action when there is an error thrown by estimateItemService.createEstimateLineItem()', () => {
      actions$.next(EstimateTakeoffActions.createLineItem({ item: <any>{} }));
      const estimateItemService = TestBed.inject(EstimateLineItemService);

      const errorMessage = { message: 'Server error', status: 409 };
      spyOn(estimateItemService, 'createEstimateLineItem').and.returnValue(throwError(errorMessage));

      const toastServiceStub = TestBed.inject(ToastService);
      const createToastSpy = spyOn(toastServiceStub, 'error');

      const effect = TestBed.inject(EstimateTakeoffEffects);

      effect.createEstimateLineItem$.subscribe((result) => {
        expect(createToastSpy).toHaveBeenCalledTimes(1);
        expect(result).toEqual(EstimateTakeoffActions.setIsLineItemDescriptionUniqueError({ isError: true }));
      });
    });

    it('should dispatch estimateTakeoffError action when there is an error thrown by estimateItemService.createEstimateLineItem() and is an asssembly', () => {
      actions$.next(EstimateTakeoffActions.createLineItem({ item: <any>{ isAssembly: true } }));
      const estimateItemService = TestBed.inject(EstimateLineItemService);

      const errorMessage = { message: 'Server error', status: 500 };
      spyOn(estimateItemService, 'createEstimateLineItem').and.returnValue(throwError(errorMessage));

      const toastServiceStub = TestBed.inject(ToastService);
      const createToastSpy = spyOn(toastServiceStub, 'error');

      const effect = TestBed.inject(EstimateTakeoffEffects);

      effect.createEstimateLineItem$.subscribe((result) => {
        expect(createToastSpy).toHaveBeenCalledTimes(1);
        expect(result).toEqual(EstimateTakeoffActions.estimateTakeoffError());
      });
    });
  });

  describe('deleteEstimateLineItems$', () => {
    it('should call deleteEstimateLineItems() service method and dispatch deleteLineItemSuccess() action when service result is valid', () => {
      const estimateItemService = TestBed.inject(EstimateLineItemService);
      const serviceSpy = spyOn(estimateItemService, 'deleteEstimateLineItems').and.returnValue(of(true));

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
      const createToastSpy = spyOn(toastServiceStub, 'error');

      const errorMessage = { message: 'Server error' };
      estimateItemService.deleteEstimateLineItems = jasmine
        .createSpy('deleteEstimateLineItems')
        .and.returnValue(throwError(errorMessage));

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
      const estimateItem: EstimateLineItem = <any>{ id: '1' };
      const estimateItemService = TestBed.inject(EstimateLineItemService);
      const serviceSpy = spyOn(estimateItemService, 'updateEstimateLineItemQuantity').and.returnValue(of(true));

      const toastServiceStub = TestBed.inject(ToastService);
      const createToastSpy = spyOn(toastServiceStub, 'success');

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
      const createToastSpy = spyOn(toastServiceStub, 'error');

      const errorMessage = { message: 'Server error' };
      estimateItemService.updateEstimateLineItemQuantity = jasmine
        .createSpy('updateLineItemQuantity')
        .and.returnValue(throwError(errorMessage));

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

  describe('createEstimateLineItems$', () => {
    it('should call createMultipleEstimateLineItems() method and dispatch createLineItemsSuccess() action when service result is valid', () => {
      const lineItems: EstimateLineItem[] = [<any>{ id: '1' }, <any>{ id: '2' }];
      const estimateItemService = TestBed.inject(EstimateLineItemService);
      const serviceSpy = spyOn(estimateItemService, 'createMultipleEstimateLineItems').and.returnValue(of(lineItems));
      const toastServiceStub = TestBed.inject(ToastService);
      const createToastSpy = spyOn(toastServiceStub, 'success');

      actions$.next(EstimateTakeoffActions.createLineItems({ lineItems: lineItems }));
      const effect = TestBed.inject(EstimateTakeoffEffects);

      const emits = [];
      effect.createEstimateLineItems$.subscribe((action) => emits.push(action));
      expect(emits[0]).toEqual(EstimateTakeoffActions.createLineItemsSuccess({ lineItems: lineItems }));

      expect(serviceSpy).toHaveBeenCalledTimes(1);
      expect(createToastSpy).toHaveBeenCalledTimes(1);
    });

    it('should dispatch estimateTakeoffError action when there is an error thrown by estimateItemService.createMultipleEstimateLineItems()', () => {
      actions$.next(EstimateTakeoffActions.createLineItems({ lineItems: [<any>{}] }));
      const estimateItemService = TestBed.inject(EstimateLineItemService);

      const errorMessage = { message: 'Server error' };
      spyOn(estimateItemService, 'createMultipleEstimateLineItems').and.returnValue(throwError(errorMessage));

      const toastServiceStub = TestBed.inject(ToastService);
      const createToastSpy = spyOn(toastServiceStub, 'error');

      const effect = TestBed.inject(EstimateTakeoffEffects);

      const emits = [];
      effect.createEstimateLineItems$.subscribe((result) => emits.push(result));

      expect(emits[0]).toEqual(EstimateTakeoffActions.estimateTakeoffError());
      expect(createToastSpy).toHaveBeenCalledTimes(1);
    });
  });

  describe('deleteLineItemsByAnnotationGroup$', () => {
    it('should call deleteEstimateLineItems() method and dispatch deleteLineItemsByAnnotationGroupSuccess when the service result is valid', () => {
       const stateService: StateService = TestBed.inject(StateService);
       const toastServiceStub = TestBed.inject(ToastService);
      stateService.selectedEstimateId$ = of('id3');

      const estimateItemService = TestBed.inject(EstimateLineItemService);
      const serviceSpy = spyOn(estimateItemService, 'deleteEstimateLineItems').and.returnValue(of(true));
      const createToastSpy = spyOn(toastServiceStub, 'success');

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
      const createToastSpy = spyOn(toastServiceStub, 'error');
      stateService.selectedEstimateId$ = of('id1');

      const errorMessage = { message: 'Server error' };
      spyOn(estimateItemService, 'deleteEstimateLineItems').and.returnValue(throwError(errorMessage));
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
      const serviceSpy = spyOn(estimateItemService, 'updateLineItemQuantities').and.returnValue(of(true));

      actions$.next(EstimateTakeoffActions.updateLineItemQuantities({ itemId: '12345', count: 7, length: 3 }));
      const effect = TestBed.inject(EstimateTakeoffEffects);

      const emits = [];
      effect.updateLineItemQuantities$.subscribe(
        (action) => emits.push(action),
        () => {}
      );

      expect(emits[0]).toEqual(EstimateTakeoffActions.updateLineItemQuantitiesSuccess());
      expect(serviceSpy).toHaveBeenCalledWith('12345', 7, 3);
    });

    it('should dispatch estimateTakeoffError action when there is an error thrown by estimateItemService.updateLineItemQuantities()', () => {
      const stateService: StateService = TestBed.inject(StateService);
      const estimateItemService = TestBed.inject(EstimateLineItemService);
      const toastServiceStub = TestBed.inject(ToastService);
      const createToastSpy = spyOn(toastServiceStub, 'error');

      const errorMessage = { message: 'Server error' };
      estimateItemService.updateLineItemQuantities = jasmine
        .createSpy('updateLineItemQuantity')
        .and.returnValue(throwError(errorMessage));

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
      stateService.selectedEstimateId$ = of('id3');

      const estimateItemService = TestBed.inject(EstimateLineItemService);
      const serviceSpy = spyOn(estimateItemService, 'deleteEstimateLineItems').and.returnValue(of(true));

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
      const createToastSpy = spyOn(toastServiceStub, 'error');
      stateService.selectedEstimateId$ = of('id1');

      const errorMessage = { message: 'Server error' };
      spyOn(estimateItemService, 'deleteEstimateLineItems').and.returnValue(throwError(errorMessage));

      const annotationDetails = {
        annotationGroup: <any>{},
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
      const itemToReplace: EstimateLineItem = <any>{
        estimateId: estimateId,
        itemDescription: 'itemToReplace',
      };
      const selectedLineItem: EstimateLineItem = <any>{
        estimateId: estimateId,
        itemDescription: 'selectedLineItem',
      };
      const isReplaceAllEnabled: boolean = true;

      const estimateItemService = TestBed.inject(EstimateLineItemService);
      const serviceSpy = spyOn(estimateItemService, 'replaceEstimateLineItem').and.returnValue(of(true));

      const translocoService = TestBed.inject(TranslocoService);
      spyOn(translocoService, 'translate')
        .withArgs('estimateTakeoffFeature.replaceItem.successReplace')
        .and.returnValue('Successfully replaced item(s)');

      const toastServiceStub = TestBed.inject(ToastService);
      const successToastSpy = spyOn(toastServiceStub, 'success');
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
      expect(successToastSpy).toHaveBeenCalledOnceWith('Successfully replaced item(s)');
    });

    it('should dispatch estimateTakeoffError action on duplicate when there is an error thrown by estimateItemService.replaceEstimateLineItem()', () => {
      const estimateId: string = 'estimateId';
      const itemToReplace: EstimateLineItem = <any>{
        estimateId: estimateId,
        itemDescription: 'itemToReplace',
      };
      const selectedLineItem: EstimateLineItem = <any>{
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
      spyOn(estimateItemService, 'replaceEstimateLineItem').and.returnValue(throwError(errorMessage));

      const translocoService = TestBed.inject(TranslocoService);
      spyOn(translocoService, 'translate')
        .withArgs('estimateTakeoffFeature.replaceItem.failedReplace')
        .and.returnValue('Failed to replace item(s)');

      const toastServiceStub = TestBed.inject(ToastService);
      const toastSpy = spyOn(toastServiceStub, 'error');

      const effect = TestBed.inject(EstimateTakeoffEffects);

      const emits = [];
      effect.replaceEstimateLineItem$.subscribe((action) => emits.push(action));

      expect(emits[0]).toEqual(EstimateTakeoffActions.estimateTakeoffError());
      expect(toastSpy).toHaveBeenCalledOnceWith('Failed to replace item(s)');
    });
  });
});
