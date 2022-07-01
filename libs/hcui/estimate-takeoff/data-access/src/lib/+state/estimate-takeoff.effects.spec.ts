import { EstimateLineItemService } from '../services/estimate-line-item.service';
import { TestBed } from '@angular/core/testing';
import { EMPTY, of, ReplaySubject, throwError } from 'rxjs';
import { provideMockActions } from '@ngrx/effects/testing';
import { EstimateTakeoffEffects } from './estimate-takeoff.effects';
import * as EstimateTakeoffActions from './estimate-takeoff.actions';
import { AssemblyType, EstimateLineItem } from '@hcworkspace/data-models/estimate-models';
import { TranslocoService, TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { ToastService } from '@hcworkspace/shared/legacy/utils-common';
import { EstimateTakeoffFacade } from './estimate-takeoff.facade';
import { MockService } from 'ng-mocks';
import { StateService } from '../application-services/state.service';

describe('EstimateTakeoffEffects', () => {
  let actions$: ReplaySubject<any>;

  beforeEach(() => {
    actions$ = new ReplaySubject(1);
    const estimateItemServiceStub = MockService(EstimateLineItemService, {
      calculateAssemblyPriceLabor() {
        return EMPTY;
      },
      createAssembly() {
        return EMPTY;
      },
      calculateLengthCountAssemblyPriceLabor() {
        return EMPTY;
      },
      updateEstimateLineItemQuantity() {
        return EMPTY;
      },
      createEstimateLineItem() {
        return EMPTY;
      },
      deleteEstimateLineItem() {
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
      isLengthCountAssembliesEnabled$: EMPTY,
      isPriceLaborSplitEnabled$: EMPTY,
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

  describe('createAssembly$', () => {
    it('should call createAssembly() service method and dispatch createAssemblySuccess() action when service result is valid', () => {
      const assembly: EstimateLineItem = <EstimateLineItem>{ id: '100', isAssembly: true, children: [] };
      const estimateItemService = TestBed.inject(EstimateLineItemService);
      const serviceSpy = spyOn(estimateItemService, 'createAssembly').and.returnValue(of(assembly));

      const toastServiceStub = TestBed.inject(ToastService);
      const createToastSpy = spyOn(toastServiceStub, 'success');

      actions$.next(EstimateTakeoffActions.createAssembly({ assembly }));
      const effect = TestBed.inject(EstimateTakeoffEffects);

      const emits = [];
      effect.createAssembly$.subscribe((action) => emits.push(action));
      expect(emits[0]).toEqual(EstimateTakeoffActions.createAssemblySuccess({ assembly }));

      expect(serviceSpy).toHaveBeenCalledTimes(1);
      expect(createToastSpy).toHaveBeenCalledTimes(1);
    });

    it('should dispatch estimateTakeoffError action when there is an error thrown by estimateItemService.createAssembly()', () => {
      actions$.next(
        EstimateTakeoffActions.createAssembly({ assembly: <EstimateLineItem>{ id: '12313', isAssembly: true } })
      );
      const estimateItemService = TestBed.inject(EstimateLineItemService);

      const errorMessage = { message: '500 Server error', status: 500 };
      spyOn(estimateItemService, 'createAssembly').and.returnValue(throwError(errorMessage));

      const toastServiceStub = TestBed.inject(ToastService);
      const createToastSpy = spyOn(toastServiceStub, 'error');

      const effect = TestBed.inject(EstimateTakeoffEffects);

      effect.createAssembly$.subscribe((result) => {
        expect(createToastSpy).toHaveBeenCalledTimes(1);
        expect(result).toEqual(EstimateTakeoffActions.estimateTakeoffError());
      });
    });

    it('should dispatch estimateTakeoffError action when there is an error thrown by estimateItemService.createAssembly()', () => {
      actions$.next(
        EstimateTakeoffActions.createAssembly({ assembly: <EstimateLineItem>{ id: '12313', isAssembly: true } })
      );
      const estimateItemService = TestBed.inject(EstimateLineItemService);
      const errorMessage = { message: 'Server error', status: 409 };
      spyOn(estimateItemService, 'createAssembly').and.returnValue(throwError(errorMessage));

      const effect = TestBed.inject(EstimateTakeoffEffects);

      effect.createAssembly$.subscribe((result) => {
        expect(result).toEqual(EstimateTakeoffActions.setIsLineItemDescriptionUniqueError({ isError: true }));
      });
    });
  });

  describe('duplicateAssembly$', () => {
    it('should call duplicateAssembly() service method and dispatch duplicateAssemblySuccess() action when service result is valid', () => {
      const assembly: EstimateLineItem = <EstimateLineItem>{ id: '100', isAssembly: true, children: [] };
      const estimateItemService = TestBed.inject(EstimateLineItemService);
      const serviceSpy = spyOn(estimateItemService, 'duplicateAssembly').and.returnValue(of(assembly));

      const toastServiceStub = TestBed.inject(ToastService);
      const createToastSpy = spyOn(toastServiceStub, 'success');

      actions$.next(EstimateTakeoffActions.duplicateAssembly({ assembly }));
      const effect = TestBed.inject(EstimateTakeoffEffects);

      const emits = [];
      effect.duplicateAssembly$.subscribe((action) => emits.push(action));
      expect(emits[0]).toEqual(EstimateTakeoffActions.duplicateAssemblySuccess({ assembly }));

      expect(serviceSpy).toHaveBeenCalledTimes(1);
      expect(createToastSpy).toHaveBeenCalledTimes(1);
    });

    it('should dispatch estimateTakeoffError action on duplicate when there is an error thrown by estimateItemService.duplicateAssembly()', () => {
      actions$.next(
        EstimateTakeoffActions.duplicateAssembly({ assembly: <EstimateLineItem>{ id: '12313', isAssembly: true } })
      );
      const estimateItemService = TestBed.inject(EstimateLineItemService);

      const errorMessage = { message: '500 Server error', status: 500 };
      spyOn(estimateItemService, 'duplicateAssembly').and.returnValue(throwError(errorMessage));

      const toastServiceStub = TestBed.inject(ToastService);
      const createToastSpy = spyOn(toastServiceStub, 'error');

      const effect = TestBed.inject(EstimateTakeoffEffects);

      effect.duplicateAssembly$.subscribe((result) => {
        expect(createToastSpy).toHaveBeenCalledTimes(1);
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

  describe('calculateAssemblyPriceLabour$ with updateSelectedLineItemQuantity', () => {
    it('should calculate assembly price/labor information for the selected assembly when the quantity is changed', () => {
      const stateService: StateService = TestBed.inject(StateService);
      stateService.isLengthCountAssembliesEnabled$ = of(false);
      stateService.isPriceLaborSplitEnabled$ = of(true);
      const estimateItemService = TestBed.inject(EstimateLineItemService);
      const lineItemfacade = TestBed.inject(EstimateTakeoffFacade);

      estimateItemService.calculateAssemblyPriceLabor = jasmine
        .createSpy('calculateAssemblyPriceLabor')
        .and.returnValue(of({}));
      lineItemfacade.selectedLineItem$ = of(<any>{ isAssembly: true, quantity: 3 });

      const effect = TestBed.inject(EstimateTakeoffEffects);
      effect.calculateAssemblyPriceLabour$.subscribe();
      actions$.next(EstimateTakeoffActions.updateSelectedLineItemQuantity({ quantity: 3 }));

      expect(estimateItemService.calculateAssemblyPriceLabor).toHaveBeenCalledWith(
        3,
        {
          isAssembly: true,
          quantity: 3,
        },
        true
      );
    });

    it('should NOT calculate assembly price/labor information when a non-assembly line item quantity is changed', () => {
      const stateService: StateService = TestBed.inject(StateService);
      stateService.isLengthCountAssembliesEnabled$ = of(false);
      stateService.isPriceLaborSplitEnabled$ = of(true);
      const estimateItemService = TestBed.inject(EstimateLineItemService);
      const lineItemfacade = TestBed.inject(EstimateTakeoffFacade);

      estimateItemService.calculateAssemblyPriceLabor = jasmine
        .createSpy('calculateAssemblyPriceLabor')
        .and.returnValue(of({}));
      lineItemfacade.selectedLineItem$ = of(<any>{ isAssembly: false });

      const effect = TestBed.inject(EstimateTakeoffEffects);
      effect.calculateAssemblyPriceLabour$.subscribe();
      actions$.next(EstimateTakeoffActions.updateSelectedLineItemQuantity({ quantity: 3 }));

      expect(estimateItemService.calculateAssemblyPriceLabor).not.toHaveBeenCalled();
    });

    it('should calculate assembly price/labor information when the quantity is 0', () => {
      const stateService: StateService = TestBed.inject(StateService);
      stateService.isLengthCountAssembliesEnabled$ = of(false);
      stateService.isPriceLaborSplitEnabled$ = of(false);
      const estimateItemService = TestBed.inject(EstimateLineItemService);
      const lineItemfacade = TestBed.inject(EstimateTakeoffFacade);

      lineItemfacade.selectedLineItem$ = of(<any>{ isAssembly: true });
      estimateItemService.calculateAssemblyPriceLabor = jasmine
        .createSpy('calculateAssemblyPriceLabor')
        .and.returnValue(of({}));

      const effect = TestBed.inject(EstimateTakeoffEffects);
      effect.calculateAssemblyPriceLabour$.subscribe();
      actions$.next(EstimateTakeoffActions.updateSelectedLineItemQuantity({ quantity: 0 }));

      expect(estimateItemService.calculateAssemblyPriceLabor).toHaveBeenCalled();
    });

    it('should dispatch the calculated price/labor information when the calculation succeeded', () => {
      const stateService: StateService = TestBed.inject(StateService);
      stateService.isLengthCountAssembliesEnabled$ = of(false);
      stateService.isPriceLaborSplitEnabled$ = of(false);
      const estimateItemService = TestBed.inject(EstimateLineItemService);
      const lineItemfacade = TestBed.inject(EstimateTakeoffFacade);

      estimateItemService.calculateAssemblyPriceLabor = jasmine
        .createSpy('calculateAssemblyPriceLabor')
        .and.returnValue(of({}));
      lineItemfacade.selectedLineItem$ = of(<any>{ isAssembly: true, quantity: 3 });

      const effect = TestBed.inject(EstimateTakeoffEffects);
      actions$.next(EstimateTakeoffActions.updateSelectedLineItemQuantity({ quantity: 3 }));

      const emits = [];
      effect.calculateAssemblyPriceLabour$.subscribe((action) => emits.push(action));

      expect(emits[0]).toEqual(EstimateTakeoffActions.calculateAssemblyPriceLaborSuccess(<any>{ calculated: <any>{} }));
    });

    it('should provide a notification when the calculation failed', () => {
      const stateService: StateService = TestBed.inject(StateService);
      stateService.isLengthCountAssembliesEnabled$ = of(false);
      stateService.isPriceLaborSplitEnabled$ = of(false);
      const estimateItemService = TestBed.inject(EstimateLineItemService);
      const lineItemfacade = TestBed.inject(EstimateTakeoffFacade);

      const errorMessage = { message: 'Server error' };
      estimateItemService.calculateAssemblyPriceLabor = jasmine
        .createSpy('calculateAssemblyPriceLabor')
        .and.returnValue(throwError(errorMessage));
      lineItemfacade.selectedLineItem$ = of(<any>{ isAssembly: true });

      const translocoService = TestBed.inject(TranslocoService);
      spyOn(translocoService, 'translate')
        .withArgs('estimateTakeoff.addItem.assemblyPriceLaborCalculationError')
        .and.returnValue('Assembly Price Labor Calculation Error');

      const toastService = TestBed.inject(ToastService);
      spyOn(toastService, 'error');

      const effect = TestBed.inject(EstimateTakeoffEffects);
      actions$.next(EstimateTakeoffActions.updateSelectedLineItemQuantity({ quantity: 3 }));

      const emits = [];
      effect.calculateAssemblyPriceLabour$.subscribe((action) => {
        emits.push(action);
      });

      expect(emits[0]).toEqual(EstimateTakeoffActions.calculateAssemblyPriceLaborFailed());
      expect(toastService.error).toHaveBeenCalledWith('Assembly Price Labor Calculation Error');
    });

    it('should dispatch a failure action when the calculation failed', () => {
      const stateService: StateService = TestBed.inject(StateService);
      stateService.isLengthCountAssembliesEnabled$ = of(false);
      stateService.isPriceLaborSplitEnabled$ = of(false);
      const estimateItemService = TestBed.inject(EstimateLineItemService);
      const lineItemfacade = TestBed.inject(EstimateTakeoffFacade);

      const errorMessage = { message: 'Server error' };
      estimateItemService.calculateAssemblyPriceLabor = jasmine
        .createSpy('calculateAssemblyPriceLabor')
        .and.returnValue(throwError(errorMessage));
      lineItemfacade.selectedLineItem$ = of(<any>{ isAssembly: true, quantity: 3 });

      const effect = TestBed.inject(EstimateTakeoffEffects);
      actions$.next(EstimateTakeoffActions.updateSelectedLineItemQuantity({ quantity: 3 }));

      const emits = [];
      effect.calculateAssemblyPriceLabour$.subscribe((action) => emits.push(action));

      expect(emits[0]).toEqual(EstimateTakeoffActions.calculateAssemblyPriceLaborFailed());
    });
  });

  describe('deleteEstimateLineItem$', () => {
    it('should call deleteEstimateLineItem() service method and dispatch deleteLineItemSuccess() action when service result is valid', () => {
      const stateService: StateService = TestBed.inject(StateService);
      stateService.isLengthCountAssembliesEnabled$ = of(false);
      stateService.isPriceLaborSplitEnabled$ = of(true);
      const estimateItemService = TestBed.inject(EstimateLineItemService);
      const serviceSpy = spyOn(estimateItemService, 'deleteEstimateLineItem').and.returnValue(of(true));

      actions$.next(EstimateTakeoffActions.deleteLineItem({ itemId: '12345' }));
      const effect = TestBed.inject(EstimateTakeoffEffects);

      const emits = [];
      effect.deleteEstimateLineItem$.subscribe((action) => emits.push(action));

      expect(emits[0]).toEqual(EstimateTakeoffActions.deleteLineItemSuccess());
      expect(serviceSpy).toHaveBeenCalledWith('12345');
    });

    it('should dispatch estimateTakeoffError action when there is an error thrown by estimateItemService.deleteEstimateLineItem()', () => {
      const stateService: StateService = TestBed.inject(StateService);
      stateService.isLengthCountAssembliesEnabled$ = of(false);
      stateService.isPriceLaborSplitEnabled$ = of(true);
      const estimateItemService = TestBed.inject(EstimateLineItemService);
      const toastServiceStub = TestBed.inject(ToastService);
      const createToastSpy = spyOn(toastServiceStub, 'error');

      const errorMessage = { message: 'Server error' };
      estimateItemService.deleteEstimateLineItem = jasmine
        .createSpy('deleteEstimateLineItem')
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
      const stateService: StateService = TestBed.inject(StateService);
      stateService.isLengthCountAssembliesEnabled$ = of(false);
      stateService.isPriceLaborSplitEnabled$ = of(true);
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
      const stateService: StateService = TestBed.inject(StateService);
      stateService.isLengthCountAssembliesEnabled$ = of(false);
      stateService.isPriceLaborSplitEnabled$ = of(true);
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

  describe('calculateAssemblyPriceLabour$ with updateAssemblyItem', () => {
    it('should calculate assembly price/labor information for the selected assembly when the quantity of any assembly item changed', () => {
      const stateService: StateService = TestBed.inject(StateService);
      stateService.isLengthCountAssembliesEnabled$ = of(false);
      stateService.isPriceLaborSplitEnabled$ = of(true);
      const estimateItemService = TestBed.inject(EstimateLineItemService);
      const lineItemfacade = TestBed.inject(EstimateTakeoffFacade);

      estimateItemService.calculateAssemblyPriceLabor = jasmine
        .createSpy('calculateAssemblyPriceLabor')
        .and.returnValue(of({}));
      lineItemfacade.selectedLineItem$ = of(<any>{
        quantity: 10,
        isAssembly: true,
        children: [
          { id: '123', quantity: 3 },
          { id: '1234', quantity: 5 },
        ],
      });

      const effect = TestBed.inject(EstimateTakeoffEffects);
      effect.calculateAssemblyPriceLabour$.subscribe(
        () => {},
        () => {}
      );
      actions$.next(
        EstimateTakeoffActions.updateAssemblyItem({ assemblyItem: <EstimateLineItem>{ id: '123', quantity: 3 } })
      );

      expect(estimateItemService.calculateAssemblyPriceLabor).toHaveBeenCalledWith(
        10,
        {
          quantity: 10,
          isAssembly: true,
          children: [
            { id: '123', quantity: 3 },
            { id: '1234', quantity: 5 },
          ],
        },
        true
      );
    });

    it('should  calculate assembly price/labor information when Assembly quantity is 0', () => {
      const stateService: StateService = TestBed.inject(StateService);
      stateService.isLengthCountAssembliesEnabled$ = of(false);
      stateService.isPriceLaborSplitEnabled$ = of(true);
      const estimateItemService = TestBed.inject(EstimateLineItemService);
      const lineItemfacade = TestBed.inject(EstimateTakeoffFacade);

      lineItemfacade.selectedLineItem$ = of(<any>{
        quantity: 0,
        isAssembly: true,
        children: [
          { id: '123', quantity: 3 },
          { id: '1234', quantity: 5 },
        ],
      });
      estimateItemService.calculateAssemblyPriceLabor = jasmine
        .createSpy('calculateAssemblyPriceLabor')
        .and.returnValue(of({}));

      const effect = TestBed.inject(EstimateTakeoffEffects);
      effect.calculateAssemblyPriceLabour$.subscribe(
        () => {},
        () => {}
      );
      actions$.next(
        EstimateTakeoffActions.updateAssemblyItem({ assemblyItem: <EstimateLineItem>{ id: '123', quantity: 3 } })
      );

      expect(estimateItemService.calculateAssemblyPriceLabor).toHaveBeenCalled();
    });
  });

  describe('calculateAssemblyPriceLabour$ with deleteAssemblyItem', () => {
    it('should calculate assembly price/labor information for the selected assembly when the one assembly item deleted', () => {
      const stateService: StateService = TestBed.inject(StateService);
      stateService.isLengthCountAssembliesEnabled$ = of(false);
      stateService.isPriceLaborSplitEnabled$ = of(false);
      const estimateItemService = TestBed.inject(EstimateLineItemService);
      const lineItemfacade = TestBed.inject(EstimateTakeoffFacade);

      estimateItemService.calculateAssemblyPriceLabor = jasmine
        .createSpy('calculateAssemblyPriceLabor')
        .and.returnValue(of({}));
      lineItemfacade.selectedLineItem$ = of(<any>{
        quantity: 10,
        isAssembly: true,
        children: [
          { id: '123', quantity: 3 },
          { id: '1234', quantity: 5 },
        ],
      });

      const effect = TestBed.inject(EstimateTakeoffEffects);
      effect.calculateAssemblyPriceLabour$.subscribe(
        () => {},
        () => {}
      );
      actions$.next(
        EstimateTakeoffActions.deleteAssemblyItem({ assemblyItem: <EstimateLineItem>{ id: '12345', quantity: 10 } })
      );

      expect(estimateItemService.calculateAssemblyPriceLabor).toHaveBeenCalledWith(
        10,
        {
          quantity: 10,
          isAssembly: true,
          children: [
            { id: '123', quantity: 3 },
            { id: '1234', quantity: 5 },
          ],
        },
        false
      );
    });
  });

  describe('calculateAssemblyPriceLabour$ with addAssemblyItem', () => {
    it('should calculate assembly price/labor information for the selected assembly when the assembly item is added', () => {
      const stateService: StateService = TestBed.inject(StateService);
      stateService.isLengthCountAssembliesEnabled$ = of(false);
      stateService.isPriceLaborSplitEnabled$ = of(true);
      const estimateItemService = TestBed.inject(EstimateLineItemService);
      const lineItemfacade = TestBed.inject(EstimateTakeoffFacade);

      estimateItemService.calculateAssemblyPriceLabor = jasmine
        .createSpy('calculateAssemblyPriceLabor')
        .and.returnValue(of({}));
      lineItemfacade.selectedLineItem$ = of(<any>{
        quantity: 1,
        isAssembly: true,
        children: [
          { id: '123', quantity: 3 },
          { id: '1234', quantity: 5 },
          { id: '12345', quantity: 10 },
        ],
      });

      const effect = TestBed.inject(EstimateTakeoffEffects);
      effect.calculateAssemblyPriceLabour$.subscribe(
        () => {},
        () => {}
      );
      actions$.next(
        EstimateTakeoffActions.addAssemblyItem({ assemblyItem: <EstimateLineItem>{ id: '12345', quantity: 10 } })
      );

      expect(estimateItemService.calculateAssemblyPriceLabor).toHaveBeenCalledWith(
        1,
        {
          quantity: 1,
          isAssembly: true,
          children: [
            { id: '123', quantity: 3 },
            { id: '1234', quantity: 5 },
            { id: '12345', quantity: 10 },
          ],
        },
        true
      );
    });
  });

  describe('calculateLengthCountAssemblyPriceLabor$ with updateSelectedAssemblyQuantities', () => {
    it('should call calculateLengthCountAssemblyPriceLabor when the length or count quantities are changed and isLengthCountAssembliesEnabled is true', () => {
      const stateService: StateService = TestBed.inject(StateService);
      stateService.isLengthCountAssembliesEnabled$ = of(true);
      stateService.isPriceLaborSplitEnabled$ = of(false);
      const estimateItemService = TestBed.inject(EstimateLineItemService);
      const lineItemfacade = TestBed.inject(EstimateTakeoffFacade);

      estimateItemService.calculateLengthCountAssemblyPriceLabor = jasmine
        .createSpy('calculateLengthCountAssemblyPriceLabor')
        .and.returnValue(of({}));
      lineItemfacade.selectedLineItem$ = of(<any>{ isAssembly: true, assemblyLength: 3, assemblyCount: 5 });

      const effect = TestBed.inject(EstimateTakeoffEffects);
      effect.calculateLengthCountAssemblyPriceLabor$.subscribe();
      actions$.next(EstimateTakeoffActions.updateSelectedAssemblyQuantities({ assemblyLength: 3, assemblyCount: 5 }));

      expect(estimateItemService.calculateLengthCountAssemblyPriceLabor).toHaveBeenCalledWith(
        {
          isAssembly: true,
          assemblyLength: 3,
          assemblyCount: 5,
        },
        false,
        false
      );
    });

    it('should NOT call calculateLengthCountAssemblyPriceLabor when the length or count quantities are changed and isLengthCountAssembliesEnabled is true', () => {
      const stateService: StateService = TestBed.inject(StateService);
      stateService.isLengthCountAssembliesEnabled$ = of(true);
      stateService.isPriceLaborSplitEnabled$ = of(true);
      const estimateItemService = TestBed.inject(EstimateLineItemService);
      const lineItemfacade = TestBed.inject(EstimateTakeoffFacade);

      estimateItemService.calculateLengthCountAssemblyPriceLabor = jasmine
        .createSpy('calculateLengthCountAssemblyPriceLabor')
        .and.returnValue(of({}));
      lineItemfacade.selectedLineItem$ = of(<any>{ isAssembly: false });

      const effect = TestBed.inject(EstimateTakeoffEffects);
      effect.calculateLengthCountAssemblyPriceLabor$.subscribe();
      actions$.next(
        EstimateTakeoffActions.updateSelectedAssemblyQuantities({ assemblyLength: null, assemblyCount: null })
      );

      expect(estimateItemService.calculateLengthCountAssemblyPriceLabor).not.toHaveBeenCalled();
    });

    it('should dispatch the calculated price/labor information when the calculation succeeded', () => {
      const stateService: StateService = TestBed.inject(StateService);
      stateService.isLengthCountAssembliesEnabled$ = of(true);
      stateService.isPriceLaborSplitEnabled$ = of(true);
      const estimateItemService = TestBed.inject(EstimateLineItemService);
      const lineItemfacade = TestBed.inject(EstimateTakeoffFacade);

      estimateItemService.calculateLengthCountAssemblyPriceLabor = jasmine
        .createSpy('calculateLengthCountAssemblyPriceLabor')
        .and.returnValue(of({}));
      lineItemfacade.selectedLineItem$ = of(<any>{ isAssembly: true, assemblyLength: 5, assemblyCount: 7 });

      const effect = TestBed.inject(EstimateTakeoffEffects);
      actions$.next(
        EstimateTakeoffActions.updateSelectedAssemblyQuantities({ assemblyLength: null, assemblyCount: 0 })
      );

      const emits = [];
      effect.calculateLengthCountAssemblyPriceLabor$.subscribe((action) => emits.push(action));

      expect(emits[0]).toEqual(EstimateTakeoffActions.calculateAssemblyPriceLaborSuccess(<any>{ calculated: <any>{} }));
    });

    it('should provide a notification when the calculation failed', () => {
      const stateService: StateService = TestBed.inject(StateService);
      stateService.isLengthCountAssembliesEnabled$ = of(true);
      stateService.isPriceLaborSplitEnabled$ = of(true);
      const estimateItemService = TestBed.inject(EstimateLineItemService);
      const lineItemfacade = TestBed.inject(EstimateTakeoffFacade);

      const errorMessage = { message: 'Server error' };
      estimateItemService.calculateLengthCountAssemblyPriceLabor = jasmine
        .createSpy('calculateLengthCountAssemblyPriceLabor')
        .and.returnValue(throwError(errorMessage));
      lineItemfacade.selectedLineItem$ = of(<any>{ isAssembly: true, assemblyLength: 5, assemblyCount: 7 });

      const translocoService = TestBed.inject(TranslocoService);
      spyOn(translocoService, 'translate')
        .withArgs('estimateTakeoff.addItem.assemblyPriceLaborCalculationError')
        .and.returnValue('Assembly Price Labor Calculation Error');

      const toastService = TestBed.inject(ToastService);
      spyOn(toastService, 'error');

      const effect = TestBed.inject(EstimateTakeoffEffects);
      actions$.next(EstimateTakeoffActions.updateSelectedAssemblyQuantities({ assemblyLength: 5, assemblyCount: 7 }));

      const emits = [];
      effect.calculateLengthCountAssemblyPriceLabor$.subscribe((action) => {
        emits.push(action);
      });

      expect(emits[0]).toEqual(EstimateTakeoffActions.calculateAssemblyPriceLaborFailed());
      expect(toastService.error).toHaveBeenCalledWith('Assembly Price Labor Calculation Error');
    });
  });

  describe('calculateLengthCountAssemblyPriceLabor$ with updateAssemblyComponentItem', () => {
    it('should calculate assembly price/labor information for the selected assembly when the quantity of any assembly item changed', () => {
      const stateService: StateService = TestBed.inject(StateService);
      stateService.isLengthCountAssembliesEnabled$ = of(true);
      stateService.isPriceLaborSplitEnabled$ = of(true);
      const estimateItemService = TestBed.inject(EstimateLineItemService);
      const lineItemfacade = TestBed.inject(EstimateTakeoffFacade);

      estimateItemService.calculateLengthCountAssemblyPriceLabor = jasmine
        .createSpy('calculateLengthCountAssemblyPriceLabor')
        .and.returnValue(of({}));
      lineItemfacade.selectedLineItem$ = of(<any>{
        isAssembly: true,
        assemblyLength: 10,
        assemblyCount: 2,
        children: [
          { id: '123', quantity: 3 },
          { id: '1234', quantity: 5 },
        ],
      });

      const effect = TestBed.inject(EstimateTakeoffEffects);
      effect.calculateLengthCountAssemblyPriceLabor$.subscribe(
        () => {},
        () => {}
      );
      actions$.next(
        EstimateTakeoffActions.updateAssemblyComponentItem({
          updates: {
            assemblyItem: <EstimateLineItem>{ id: '123', assemblyLength: 10, assemblyCount: 3 },
            assemblyType: AssemblyType.LengthAndCount,
          },
        })
      );

      expect(estimateItemService.calculateLengthCountAssemblyPriceLabor).toHaveBeenCalledWith(
        {
          isAssembly: true,
          assemblyLength: 10,
          assemblyCount: 2,
          children: [
            { id: '123', quantity: 3 },
            { id: '1234', quantity: 5 },
          ],
        },
        false,
        true
      );
    });
  });

  describe('calculateLengthCountAssemblyPriceLabor$ with deleteAssemblyComponentItem', () => {
    it('should calculate assembly price/labor information for the selected assembly when the one assembly item deleted', () => {
      const stateService: StateService = TestBed.inject(StateService);
      stateService.isLengthCountAssembliesEnabled$ = of(true);
      stateService.isPriceLaborSplitEnabled$ = of(true);
      const estimateItemService = TestBed.inject(EstimateLineItemService);
      const lineItemfacade = TestBed.inject(EstimateTakeoffFacade);

      estimateItemService.calculateLengthCountAssemblyPriceLabor = jasmine
        .createSpy('calculateLengthCountAssemblyPriceLabor')
        .and.returnValue(of({}));
      const selectedLineItem = {
        isAssembly: true,
        assemblyLength: null,
        assemblyCount: 10,
        children: [
          { id: '123', quantity: 3 },
          { id: '1234', quantity: 5 },
        ],
      };
      lineItemfacade.selectedLineItem$ = of(<any>selectedLineItem);

      const effect = TestBed.inject(EstimateTakeoffEffects);
      effect.calculateLengthCountAssemblyPriceLabor$.subscribe(
        () => {},
        () => {}
      );
      actions$.next(
        EstimateTakeoffActions.deleteAssemblyComponentItem({
          updates: { assemblyItem: <EstimateLineItem>{ id: '12345' }, assemblyType: AssemblyType.Count },
        })
      );

      expect(estimateItemService.calculateLengthCountAssemblyPriceLabor).toHaveBeenCalledWith(
        selectedLineItem,
        false,
        true
      );
    });
  });

  describe('calculateLengthCountAssemblyPriceLabor$ with addAssemblyComponentItem', () => {
    it('should calculate assembly price/labor information for the selected assembly when the assembly item is added', () => {
      const stateService: StateService = TestBed.inject(StateService);
      stateService.isLengthCountAssembliesEnabled$ = of(true);
      stateService.isPriceLaborSplitEnabled$ = of(true);
      const estimateItemService = TestBed.inject(EstimateLineItemService);
      const lineItemfacade = TestBed.inject(EstimateTakeoffFacade);

      estimateItemService.calculateLengthCountAssemblyPriceLabor = jasmine
        .createSpy('calculateLengthCountAssemblyPriceLabor')
        .and.returnValue(of({}));
      const selectedLineItem = {
        isAssembly: true,
        assemblyLength: null,
        assemblyCount: 10,
        children: [
          { id: '123', quantity: 3 },
          { id: '1234', quantity: 5 },
          { id: '12345', quantity: 10 },
        ],
      };
      lineItemfacade.selectedLineItem$ = of(<any>selectedLineItem);

      const effect = TestBed.inject(EstimateTakeoffEffects);
      effect.calculateLengthCountAssemblyPriceLabor$.subscribe(
        () => {},
        () => {}
      );
      actions$.next(
        EstimateTakeoffActions.addAssemblyComponentItem({
          updates: { assemblyItem: <EstimateLineItem>{ id: '12' }, assemblyType: AssemblyType.Length },
        })
      );

      expect(estimateItemService.calculateLengthCountAssemblyPriceLabor).toHaveBeenCalledWith(
        selectedLineItem,
        false,
        true
      );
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

  describe("deleteLineItemsByAnnotationGroup$", () => {
    it('should call deleteEstimateLineItems() method and dispatch deleteLineItemsByAnnotationGroupSuccess when the service result is valid', () => {
      const stateService: StateService = TestBed.inject(StateService);
      const toastServiceStub = TestBed.inject(ToastService);
      stateService.isLengthCountAssembliesEnabled$ = of(true);
      stateService.selectedEstimateId$ = of("id3");

      const estimateItemService = TestBed.inject(EstimateLineItemService);
      const serviceSpy = spyOn(estimateItemService, 'deleteEstimateLineItems').and.returnValue(of(true));
      const createToastSpy = spyOn(toastServiceStub, 'success');

      actions$.next(EstimateTakeoffActions.deleteLineItemsByAnnotationGroup({ itemIds: ["id1", "id2"], fittingId: "id"}));
      const effect = TestBed.inject(EstimateTakeoffEffects);

      const emits = [];
      effect.deleteLineItemsByAnnotationGroup$.subscribe(
        (action) => emits.push(action),
        () => {}
      );

      expect(emits[0]).toEqual(EstimateTakeoffActions.deleteLineItemsByAnnotationGroupSuccess({ fittingId: 'id' }));
      expect(createToastSpy).toHaveBeenCalledTimes(1);
      expect(serviceSpy).toHaveBeenCalledWith(["id1", "id2"], 'id3');
    });

    it('should dispatch estimateTakeoffError when there is an error thrown by estimateItemService.deleteEstimateLineItems()', () => {
      const stateService: StateService = TestBed.inject(StateService);
      stateService.isLengthCountAssembliesEnabled$ = of(true);
      const estimateItemService = TestBed.inject(EstimateLineItemService);
      const toastServiceStub = TestBed.inject(ToastService);
      const createToastSpy = spyOn(toastServiceStub, 'error');
      stateService.selectedEstimateId$ = of("id1");

      const errorMessage = { message: 'Server error' };
      spyOn(estimateItemService, 'deleteEstimateLineItems').and.returnValue(throwError(errorMessage));
      const effect = TestBed.inject(EstimateTakeoffEffects);
      actions$.next(EstimateTakeoffActions.deleteLineItemsByAnnotationGroup({ itemIds: ['id1', 'id2'], fittingId: 'id' }));

      const emits = [];
      effect.deleteLineItemsByAnnotationGroup$.subscribe(
        (action) => emits.push(action),
        () => { }
      );

      expect(emits[0]).toEqual(EstimateTakeoffActions.estimateTakeoffError());
      expect(createToastSpy).toHaveBeenCalled();
    });
  });

  describe('updateLineItemQuantities$', () => {
    it('should call updateLineItemQuantities() method and dispatch updateLineItemQuantitiesSuccess() action when service result is valid', () => {
      const stateService: StateService = TestBed.inject(StateService);
      stateService.isLengthCountAssembliesEnabled$ = of(true);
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
      stateService.isLengthCountAssembliesEnabled$ = of(true);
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

  describe("deleteEstimateLineItems$", () => {
    it('should call deleteEstimateLineItems() method and dispatch deleteLineItemsSuccess when the service result is valid', () => {
      const stateService: StateService = TestBed.inject(StateService);
      stateService.isLengthCountAssembliesEnabled$ = of(true);
      stateService.selectedEstimateId$ = of("id3");

      const estimateItemService = TestBed.inject(EstimateLineItemService);
      const serviceSpy = spyOn(estimateItemService, 'deleteEstimateLineItems').and.returnValue(of(true));

      actions$.next(EstimateTakeoffActions.deleteLineItems({ itemIds: ["id1", "id2"]}));
      const effect = TestBed.inject(EstimateTakeoffEffects);

      const emits = [];
      effect.deleteEstimateLineItems$.subscribe(
        (action) => emits.push(action),
        () => {}
      );

      expect(emits[0]).toEqual(EstimateTakeoffActions.deleteLineItemsSuccess());
      expect(serviceSpy).toHaveBeenCalledWith(["id1", "id2"], 'id3');
    });

    it('should dispatch estimateTakeoffError when there is an error thrown by estimateItemService.deleteEstimateLineItems()', () => {
      const stateService: StateService = TestBed.inject(StateService);
      stateService.isLengthCountAssembliesEnabled$ = of(true);
      const estimateItemService = TestBed.inject(EstimateLineItemService);
      const toastServiceStub = TestBed.inject(ToastService);
      const createToastSpy = spyOn(toastServiceStub, 'error');
      stateService.selectedEstimateId$ = of("id1");

      const errorMessage = { message: 'Server error' };
      spyOn(estimateItemService, 'deleteEstimateLineItems').and.returnValue(throwError(errorMessage));
      const effect = TestBed.inject(EstimateTakeoffEffects);
      actions$.next(EstimateTakeoffActions.deleteLineItems({ itemIds: ['id1', 'id2'] }));

      const emits = [];
      effect.deleteEstimateLineItems$.subscribe(
        (action) => emits.push(action),
        () => { }
      );

      expect(emits[0]).toEqual(EstimateTakeoffActions.estimateTakeoffError());
      expect(createToastSpy).toHaveBeenCalled();
    });
  });
});
