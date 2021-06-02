import { EstimateLineItemService } from '../services/estimate-line-item.service';
import { TestBed } from '@angular/core/testing';
import { of, ReplaySubject, throwError } from 'rxjs';
import { provideMockActions } from '@ngrx/effects/testing';
import { EstimateTakeoffEffects } from './estimate-takeoff.effects';
import * as EstimateTakeoffActions from './estimate-takeoff.actions';
import { EstimateLineItem } from '@hcworkspace/data-models/estimate-models';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { ToastService } from '@hcworkspace/utils-common';
import { EstimateTakeoffFacade } from './estimate-takeoff.facade';
import { MockService } from 'ng-mocks';

describe('EstimateTakeoffEffects', () => {
  let actions$: ReplaySubject<any>;

  beforeEach(() => {
    actions$ = new ReplaySubject(1);
    let estimateItemService: EstimateLineItemService = <any>{
      addItem() { },
      createLuckinsItemWithPrice() { },
      createEstimateLineItem() { },
      deleteEstimateLineItem() { },
      calculateAssemblyPriceLabor() {return of()},
      updateEstimateLineItemQuantity(){return of()},
      reloadItems() {},
      loadTotalLaborFromEstimateLineItem() {},
      loadTotalPriceFromEstimateLineItem() {},
      loadLaborDetailFromEstimateLineItem() {},
    };

    let toastServiceStub: ToastService = <any>{
      success(): any { },
      error(message: string) { },
    };

    TestBed.configureTestingModule({
      imports: [TranslocoTestingModule],
      providers: [
        EstimateTakeoffEffects,
        { provide: EstimateLineItemService, useFactory: () => estimateItemService },
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
        { provide: ToastService, useFactory: () => toastServiceStub },
        { provide: EstimateTakeoffFacade, useValue: MockService(EstimateTakeoffFacade) },
        provideMockActions(() => actions$),
      ],
    });
  });

  it('should be created', () => {
    const effect = TestBed.inject(EstimateTakeoffEffects);
    expect(effect).toBeTruthy();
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
      effect.createEstimateLineItem$.subscribe(action => emits.push(action));
      expect(emits[0]).toEqual(EstimateTakeoffActions.createLineItemSuccess({ item: estimateItem }));

      expect(serviceSpy).toHaveBeenCalledTimes(1);
      expect(createToastSpy).toHaveBeenCalledTimes(1);
    });

    it('should dispatch estimateTakeoffError action when there is an error thrown by estimateItemService.createEstimateLineItem()', () => {
      actions$.next(EstimateTakeoffActions.createLineItem({ item: <any>{} }));
      const estimateItemService = TestBed.inject(EstimateLineItemService);

      const errorMessage = { message: 'Server error' };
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

  describe('takeoffAssemblyQuantityChanged$', () => {
    it('should calculate assembly price/labor information for the selected assembly when the quantity is changed', () => {
      const estimateItemService = TestBed.inject(EstimateLineItemService);
      const lineItemfacade = TestBed.inject(EstimateTakeoffFacade);

      estimateItemService.calculateAssemblyPriceLabor = jasmine.createSpy('calculateAssemblyPriceLabor').and.returnValue(of({}));
      lineItemfacade.selectedLineItem$ = of(<any>{ isAssembly: true });

      const effect = TestBed.inject(EstimateTakeoffEffects);
      effect.takeoffAssemblyQuantityChanged$.subscribe();
      actions$.next(EstimateTakeoffActions.updateSelectedLineItemQuantity({ quantity: 3 }));

      expect(estimateItemService.calculateAssemblyPriceLabor).toHaveBeenCalledWith(3, { isAssembly: true });
    });

    it('should NOT calculate assembly price/labor information when a non-assembly line item quantity is changed', () => {
      const estimateItemService = TestBed.inject(EstimateLineItemService);
      const lineItemfacade = TestBed.inject(EstimateTakeoffFacade);

      estimateItemService.calculateAssemblyPriceLabor = jasmine.createSpy('calculateAssemblyPriceLabor').and.returnValue(of({}));
      lineItemfacade.selectedLineItem$ = of(<any>{ isAssembly: false });

      const effect = TestBed.inject(EstimateTakeoffEffects);
      effect.takeoffAssemblyQuantityChanged$.subscribe();
      actions$.next(EstimateTakeoffActions.updateSelectedLineItemQuantity({ quantity: 3 }));

      expect(estimateItemService.calculateAssemblyPriceLabor).not.toHaveBeenCalled();
    });

    it('should NOT calculate assembly price/labor information when the quantity is 0', () => {
      const estimateItemService = TestBed.inject(EstimateLineItemService);
      const lineItemfacade = TestBed.inject(EstimateTakeoffFacade);

      lineItemfacade.selectedLineItem$ = of(<any>{ isAssembly: true });
      estimateItemService.calculateAssemblyPriceLabor = jasmine.createSpy('calculateAssemblyPriceLabor');

      const effect = TestBed.inject(EstimateTakeoffEffects);
      effect.takeoffAssemblyQuantityChanged$.subscribe();
      actions$.next(EstimateTakeoffActions.updateSelectedLineItemQuantity({ quantity: 0 }));

      expect(estimateItemService.calculateAssemblyPriceLabor).not.toHaveBeenCalled();
    });

    it('should dispatch the calculated price/labor information when the calculation succeeded', () => {
      const estimateItemService = TestBed.inject(EstimateLineItemService);
      const lineItemfacade = TestBed.inject(EstimateTakeoffFacade);

      estimateItemService.calculateAssemblyPriceLabor = jasmine.createSpy('calculateAssemblyPriceLabor').and.returnValue(of({}));
      lineItemfacade.selectedLineItem$ = of(<any>{ isAssembly: true });

      const effect = TestBed.inject(EstimateTakeoffEffects);
      actions$.next(EstimateTakeoffActions.updateSelectedLineItemQuantity({ quantity: 3 }));

      const emits = [];
      effect.takeoffAssemblyQuantityChanged$.subscribe(action => emits.push(action));

      expect(emits[0]).toEqual(EstimateTakeoffActions.assemblyQuantityChangedCalculationSuccess(<any>{ calculated: <any>{} }));
    });

    it('should provide a notification when the calculation failed', () => {
      const estimateItemService = TestBed.inject(EstimateLineItemService);
      const lineItemfacade = TestBed.inject(EstimateTakeoffFacade);

      const errorMessage = { message: 'Server error' };
      estimateItemService.calculateAssemblyPriceLabor = jasmine.createSpy('calculateAssemblyPriceLabor').and.returnValue(throwError(errorMessage));
      lineItemfacade.selectedLineItem$ = of(<any>{ isAssembly: true });

      const effect = TestBed.inject(EstimateTakeoffEffects);
      actions$.next(EstimateTakeoffActions.updateSelectedLineItemQuantity({ quantity: 3 }));

      const toastServiceStub = TestBed.inject(ToastService);
      const createToastSpy = spyOn(toastServiceStub, 'error');

      effect.takeoffAssemblyQuantityChanged$.subscribe(action => {
        expect(createToastSpy).toHaveBeenCalledTimes(1);
        expect(action).toEqual(EstimateTakeoffActions.assemblyQuantityChangedCalculationFailed());
      });
    });

    it('should dispatch a failure action when the calculation failed', () => {
      const estimateItemService = TestBed.inject(EstimateLineItemService);
      const lineItemfacade = TestBed.inject(EstimateTakeoffFacade);

      const errorMessage = { message: 'Server error' };
      estimateItemService.calculateAssemblyPriceLabor = jasmine.createSpy('calculateAssemblyPriceLabor').and.returnValue(throwError(errorMessage));
      lineItemfacade.selectedLineItem$ = of(<any>{ isAssembly: true });

      const effect = TestBed.inject(EstimateTakeoffEffects);
      actions$.next(EstimateTakeoffActions.updateSelectedLineItemQuantity({ quantity: 3 }));

      const emits = [];
      effect.takeoffAssemblyQuantityChanged$.subscribe(action => emits.push(action));

      expect(emits[0]).toEqual(EstimateTakeoffActions.assemblyQuantityChangedCalculationFailed());
    });
  });

  describe('deleteEstimateLineItem$', () => {
    it('should call deleteEstimateLineItem() method and dispatch deleteLineItemSuccess() action when service result is valid', () => {
      const estimateItem: EstimateLineItem = <any>{ id: '1' };
      const estimateItemService = TestBed.inject(EstimateLineItemService);
      const serviceSpy = spyOn(estimateItemService, 'deleteEstimateLineItem').and.returnValue(of(true));

      const toastServiceStub = TestBed.inject(ToastService);
      const createToastSpy = spyOn(toastServiceStub, 'success');

      actions$.next(EstimateTakeoffActions.deleteLineItem({ itemId: "12345" }));
      const effect = TestBed.inject(EstimateTakeoffEffects);

      const emits = [];
      effect.deleteEstimateLineItem$.subscribe(action => emits.push(action));

      expect(emits[0]).toEqual(EstimateTakeoffActions.deleteLineItemSuccess());
      expect(serviceSpy).toHaveBeenCalledWith("12345")
    });

    it('should dispatch estimateTakeoffError action when there is an error thrown by estimateItemService.deleteEstimateLineItem()', () => {
      const estimateItemService = TestBed.inject(EstimateLineItemService);
      const toastServiceStub = TestBed.inject(ToastService);
      const createToastSpy = spyOn(toastServiceStub, 'error');

      const errorMessage = { message: 'Server error' };
      estimateItemService.deleteEstimateLineItem = jasmine.createSpy('deleteEstimateLineItem').and.returnValue(throwError(errorMessage));

      const effect = TestBed.inject(EstimateTakeoffEffects);
      actions$.next(EstimateTakeoffActions.deleteLineItem({ itemId: "12345" }));

      const emits = [];
      effect.deleteEstimateLineItem$.subscribe(action => emits.push(action));

      expect(emits[0]).toEqual(EstimateTakeoffActions.estimateTakeoffError());
      expect(createToastSpy).toHaveBeenCalled();
    });
  });

  describe('deleteLineItemSuccess$', () => {
    it('should call reloadItems() method and dispatch deleteLineItemReloadSuccess()', () => {
      const estimateItemService = TestBed.inject(EstimateLineItemService);
      const serviceSpy = spyOn(estimateItemService, 'reloadItems');

      actions$.next(EstimateTakeoffActions.deleteLineItemSuccess());
      const effect = TestBed.inject(EstimateTakeoffEffects);

      const emits = [];
      effect.deleteEstimateLineItemSuccess$.subscribe(action => emits.push(action));

      expect(emits[0]).toEqual(EstimateTakeoffActions.deleteLineItemReloadSuccess());
      expect(serviceSpy).toHaveBeenCalled();
    });
  });

  describe('updateEstimateLineItemQuantity$', () => {
    it('should call updateEstimateLineItemQuantity() method and dispatch updateLineItemQuantitySuccess() action when service result is valid', () => {
      const estimateItem: EstimateLineItem = <any>{ id: '1' };
      const estimateItemService = TestBed.inject(EstimateLineItemService);
      const serviceSpy = spyOn(estimateItemService, 'updateEstimateLineItemQuantity').and.returnValue(of(true));

      const toastServiceStub = TestBed.inject(ToastService);
      const createToastSpy = spyOn(toastServiceStub, 'success');

      actions$.next(EstimateTakeoffActions.updateLineItemQuantity({ itemId: "12345", quantity: 789 }));
      const effect = TestBed.inject(EstimateTakeoffEffects);

      const emits = [];
      effect.updateEstimateLineItemQuantity$.subscribe(action => emits.push(action));

      expect(emits[0]).toEqual(EstimateTakeoffActions.updateLineItemQuantitySuccess());
      expect(serviceSpy).toHaveBeenCalledWith("12345",789)
    });

    it('should dispatch estimateTakeoffError action when there is an error thrown by estimateItemService.updateEstimateLineItemQuantity()', () => {
      const estimateItemService = TestBed.inject(EstimateLineItemService);
      const toastServiceStub = TestBed.inject(ToastService);
      const createToastSpy = spyOn(toastServiceStub, 'error');

      const errorMessage = { message: 'Server error' };
      estimateItemService.updateEstimateLineItemQuantity = jasmine.createSpy('updateLineItemQuantity').and.returnValue(throwError(errorMessage));

      const effect = TestBed.inject(EstimateTakeoffEffects);
      actions$.next(EstimateTakeoffActions.updateLineItemQuantity({ itemId: "12345", quantity: 789 }));

      const emits = [];
      effect.updateEstimateLineItemQuantity$.subscribe(action => emits.push(action));

      expect(emits[0]).toEqual(EstimateTakeoffActions.estimateTakeoffError());
      expect(createToastSpy).toHaveBeenCalled();
    });
  });

  describe('loadTotalLaborFromEstimateLineItem$', () => {
    it('should call loadTotalLaborFromEstimateLineItem() method and dispatch loadTotalLaborFromEstimateLineItemSuccess() action when service result is valid', () => {
      const estimateItemService = TestBed.inject(EstimateLineItemService);
      const serviceSpy = spyOn(estimateItemService, 'loadTotalLaborFromEstimateLineItem').and.returnValue(of(0));

      actions$.next(EstimateTakeoffActions.loadTotalLaborFromEstimateLineItem({ selectedEstimateId: "test" }));
      const effect = TestBed.inject(EstimateTakeoffEffects);

      const emits = [];
      effect.loadTotalLaborFromEstimateLineItem$.subscribe(action => emits.push(action));

      expect(emits[0]).toEqual(EstimateTakeoffActions.loadTotalLaborFromEstimateLineItemSuccess({labor: 0}));
      expect(serviceSpy).toHaveBeenCalledWith('test')
    });

    it('should dispatch estimateTakeoffError action when there is an error thrown by estimateItemService.loadTotalLaborFromEstimateLineItem()', () => {
      const estimateItemService = TestBed.inject(EstimateLineItemService);

      const errorMessage = { message: 'Server error' };
      estimateItemService.loadTotalLaborFromEstimateLineItem = jasmine.createSpy('loadTotalLaborFromEstimateLineItem').and.returnValue(throwError(errorMessage));

      const effect = TestBed.inject(EstimateTakeoffEffects);
      actions$.next(EstimateTakeoffActions.loadTotalLaborFromEstimateLineItem({ selectedEstimateId: "test" }));

      const emits = [];
      effect.loadTotalLaborFromEstimateLineItem$.subscribe(action => emits.push(action));

      expect(emits[0]).toEqual(EstimateTakeoffActions.estimateTakeoffError());
    });
  });

  describe('loadTotalPriceFromEstimateLineItem$', () => {
    it('should call loadTotalPriceFromEstimateLineItem() method and dispatch loadTotalPriceFromEstimateLineItemSuccess() action when service result is valid', () => {
      const estimateItemService = TestBed.inject(EstimateLineItemService);
      const serviceSpy = spyOn(estimateItemService, 'loadTotalPriceFromEstimateLineItem').and.returnValue(of(0));

      actions$.next(EstimateTakeoffActions.loadTotalPriceFromEstimateLineItem({ selectedEstimateId: "test" }));
      const effect = TestBed.inject(EstimateTakeoffEffects);

      const emits = [];
      effect.loadTotalPriceFromEstimateLineItem$.subscribe(action => emits.push(action));

      expect(emits[0]).toEqual(EstimateTakeoffActions.loadTotalPriceFromEstimateLineItemSuccess({price: 0}));
      expect(serviceSpy).toHaveBeenCalledWith('test')
    });

    it('should dispatch estimateTakeoffError action when there is an error thrown by estimateItemService.loadTotalPriceFromEstimateLineItem()', () => {
      const estimateItemService = TestBed.inject(EstimateLineItemService);

      const errorMessage = { message: 'Server error' };
      estimateItemService.loadTotalPriceFromEstimateLineItem = jasmine.createSpy('loadTotalPriceFromEstimateLineItem').and.returnValue(throwError(errorMessage));

      const effect = TestBed.inject(EstimateTakeoffEffects);
      actions$.next(EstimateTakeoffActions.loadTotalPriceFromEstimateLineItem({ selectedEstimateId: "test" }));

      const emits = [];
      effect.loadTotalPriceFromEstimateLineItem$.subscribe(action => emits.push(action));

      expect(emits[0]).toEqual(EstimateTakeoffActions.estimateTakeoffError());
    });
  });

  describe('loadLaborDetailFromEstimateLineItem$', () => {
    it('should call loadLaborDetailFromEstimateLineItem() method and dispatch loadLaborDetailFromEstimateLineItemSuccess() action when service result is valid', () => {
      const estimateItemService = TestBed.inject(EstimateLineItemService);
      const serviceSpy = spyOn(estimateItemService, 'loadLaborDetailFromEstimateLineItem').and.returnValue(of(0));

      actions$.next(EstimateTakeoffActions.loadLaborDetailFromEstimateLineItem({ selectedEstimateId: "test" }));
      const effect = TestBed.inject(EstimateTakeoffEffects);

      const emits = [];
      effect.loadLaborDetailFromEstimateLineItem$.subscribe(action => emits.push(action));

      expect(emits[0]).toEqual(EstimateTakeoffActions.loadLaborDetailFromEstimateLineItemSuccess({breakdowns: 0}));
      expect(serviceSpy).toHaveBeenCalledWith('test')
    });

    it('should dispatch loadLaborDetailFromEstimateLineItem action when there is an error thrown by estimateItemService.loadLaborDetailFromEstimateLineItem()', () => {
      const estimateItemService = TestBed.inject(EstimateLineItemService);

      const errorMessage = { message: 'Server error' };
      estimateItemService.loadLaborDetailFromEstimateLineItem = jasmine.createSpy('loadLaborDetailFromEstimateLineItem').and.returnValue(throwError(errorMessage));

      const effect = TestBed.inject(EstimateTakeoffEffects);
      actions$.next(EstimateTakeoffActions.loadLaborDetailFromEstimateLineItem({ selectedEstimateId: "test" }));

      const emits = [];
      effect.loadLaborDetailFromEstimateLineItem$.subscribe(action => emits.push(action));

      expect(emits[0]).toEqual(EstimateTakeoffActions.estimateTakeoffError());
    });
  });
});
