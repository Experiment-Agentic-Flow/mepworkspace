import { EstimateLineItemService } from '../services/estimate-line-item.service';
import { TestBed } from '@angular/core/testing';
import { EMPTY, of, ReplaySubject, throwError } from 'rxjs';
import { provideMockActions } from '@ngrx/effects/testing';
import * as EstimateTakeoffActions from './estimate-takeoff.actions';
import { AssemblyType } from '@hcworkspace/data-models/estimate-models';
import { TranslocoService, TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { ToastService } from '@hcworkspace/shared/legacy/utils-common';
import { EstimateTakeoffFacade } from './estimate-takeoff.facade';
import { MockService } from 'ng-mocks';
import { StateService } from '../application-services/state.service';
import { EstimateLineItem } from '@hcworkspace/takeoff/estimate/model';
import { EstimateTakeoffAssembliesEffects } from './estimate-takeoff.assemblies.effects';

describe('EstimateTakeoffAssembliesEffects', () => {
  let actions$: ReplaySubject<any>;

  beforeEach(() => {
    actions$ = new ReplaySubject(1);
    const estimateItemServiceStub = MockService(EstimateLineItemService, {
      createAssembly() {
        return EMPTY;
      },
      calculateLengthCountAssemblyPriceLabor() {
        return EMPTY;
      },
    });

    const estimateTakeoffFacadeStub = MockService(EstimateTakeoffFacade, {
      selectedLineItem$: EMPTY,
    });

    const stateServiceStub = MockService(StateService, {
      isPriceLaborSplitEnabled$: EMPTY,
    });

    const toastServiceStub: ToastService = <any>{
      success(): any {},
      error(message: string) {},
    };

    TestBed.configureTestingModule({
      imports: [TranslocoTestingModule],
      providers: [
        EstimateTakeoffAssembliesEffects,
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
    const effect = TestBed.inject(EstimateTakeoffAssembliesEffects);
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
      const effect = TestBed.inject(EstimateTakeoffAssembliesEffects);

      const emits = [];
      effect.createAssembly$.subscribe((action) => emits.push(action));
      expect(emits[0]).toEqual(EstimateTakeoffActions.createAssemblySuccess({ assembly }));

      expect(serviceSpy).toHaveBeenCalledWith(assembly);
      expect(serviceSpy).toHaveBeenCalledTimes(1);
      expect(createToastSpy).toHaveBeenCalledTimes(1);
    });

    it('should dispatch estimateTakeoffError action when there is an error thrown by estimateItemService.createAssembly()', () => {
      const estimateLineItem: EstimateLineItem = <any>{ id: '12313', isAssembly: true };
      actions$.next(EstimateTakeoffActions.createAssembly({ assembly: estimateLineItem }));
      const estimateItemService = TestBed.inject(EstimateLineItemService);
      const errorMessage = { message: '500 Server error', status: 500 };
      const serviceSpy = spyOn(estimateItemService, 'createAssembly').and.returnValue(throwError(errorMessage));

      const toastServiceStub = TestBed.inject(ToastService);
      const createToastSpy = spyOn(toastServiceStub, 'error');

      const effect = TestBed.inject(EstimateTakeoffAssembliesEffects);

      effect.createAssembly$.subscribe((result) => {
        expect(createToastSpy).toHaveBeenCalledTimes(1);
        expect(result).toEqual(EstimateTakeoffActions.estimateTakeoffError());
      });
      expect(serviceSpy).toHaveBeenCalledWith(estimateLineItem);
    });

    it('should dispatch estimateTakeoffError action when there is an error thrown by estimateItemService.createAssembly()', () => {
      const estimateLineItem: EstimateLineItem = <any>{ id: '12313', isAssembly: true };
      actions$.next(EstimateTakeoffActions.createAssembly({ assembly: estimateLineItem }));
      const stateService: StateService = TestBed.inject(StateService);
      stateService.isPriceLaborSplitEnabled$ = of(true);
      const estimateItemService = TestBed.inject(EstimateLineItemService);
      const errorMessage = { message: 'Server error', status: 409 };
      const serviceSpy = spyOn(estimateItemService, 'createAssembly').and.returnValue(throwError(errorMessage));

      const effect = TestBed.inject(EstimateTakeoffAssembliesEffects);

      effect.createAssembly$.subscribe((result) => {
        expect(result).toEqual(EstimateTakeoffActions.setIsLineItemDescriptionUniqueError({ isError: true }));
      });
      expect(serviceSpy).toHaveBeenCalledWith(estimateLineItem);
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
      const effect = TestBed.inject(EstimateTakeoffAssembliesEffects);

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

      const effect = TestBed.inject(EstimateTakeoffAssembliesEffects);

      effect.duplicateAssembly$.subscribe((result) => {
        expect(createToastSpy).toHaveBeenCalledTimes(1);
        expect(result).toEqual(EstimateTakeoffActions.estimateTakeoffError());
      });
    });
  });

  describe('calculateLengthCountAssemblyPriceLabor$ with updateSelectedAssemblyQuantities', () => {
    it('should call calculateLengthCountAssemblyPriceLabor when the length or count quantities are changed', () => {
      const stateService: StateService = TestBed.inject(StateService);
      stateService.isPriceLaborSplitEnabled$ = of(false);
      const estimateItemService = TestBed.inject(EstimateLineItemService);
      const lineItemfacade = TestBed.inject(EstimateTakeoffFacade);

      estimateItemService.calculateLengthCountAssemblyPriceLabor = jasmine
        .createSpy('calculateLengthCountAssemblyPriceLabor')
        .and.returnValue(of({}));
      lineItemfacade.selectedLineItem$ = of({
        isAssembly: true,
        assemblyLength: 3,
        assemblyCount: 5,
      } as EstimateLineItem);

      const effect = TestBed.inject(EstimateTakeoffAssembliesEffects);
      effect.calculateLengthCountAssemblyPriceLabor$.subscribe();
      actions$.next(EstimateTakeoffActions.updateSelectedAssemblyQuantities({ assemblyLength: 3, assemblyCount: 5 }));

      expect(estimateItemService.calculateLengthCountAssemblyPriceLabor).toHaveBeenCalledWith(
        {
          isAssembly: true,
          assemblyLength: 3,
          assemblyCount: 5,
        } as EstimateLineItem,
        false,
        false
      );
    });

    it('should NOT call calculateLengthCountAssemblyPriceLabor when the length or count quantities are changed', () => {
      const stateService: StateService = TestBed.inject(StateService);
      stateService.isPriceLaborSplitEnabled$ = of(true);
      const estimateItemService = TestBed.inject(EstimateLineItemService);
      const lineItemfacade = TestBed.inject(EstimateTakeoffFacade);

      estimateItemService.calculateLengthCountAssemblyPriceLabor = jasmine
        .createSpy('calculateLengthCountAssemblyPriceLabor')
        .and.returnValue(of({}));
      lineItemfacade.selectedLineItem$ = of({ isAssembly: false } as EstimateLineItem);

      const effect = TestBed.inject(EstimateTakeoffAssembliesEffects);
      effect.calculateLengthCountAssemblyPriceLabor$.subscribe();
      actions$.next(
        EstimateTakeoffActions.updateSelectedAssemblyQuantities({ assemblyLength: null, assemblyCount: null })
      );

      expect(estimateItemService.calculateLengthCountAssemblyPriceLabor).not.toHaveBeenCalled();
    });

    it('should dispatch the calculated price/labor information when the calculation succeeded', () => {
      const stateService: StateService = TestBed.inject(StateService);
      stateService.isPriceLaborSplitEnabled$ = of(true);
      const estimateItemService = TestBed.inject(EstimateLineItemService);
      const lineItemfacade = TestBed.inject(EstimateTakeoffFacade);

      estimateItemService.calculateLengthCountAssemblyPriceLabor = jasmine
        .createSpy('calculateLengthCountAssemblyPriceLabor')
        .and.returnValue(of({}));
      lineItemfacade.selectedLineItem$ = of({
        isAssembly: true,
        assemblyLength: 5,
        assemblyCount: 7,
      } as EstimateLineItem);

      const effect = TestBed.inject(EstimateTakeoffAssembliesEffects);
      actions$.next(
        EstimateTakeoffActions.updateSelectedAssemblyQuantities({ assemblyLength: null, assemblyCount: 0 })
      );

      const emits = [];
      effect.calculateLengthCountAssemblyPriceLabor$.subscribe((action) => emits.push(action));

      expect(emits[0]).toEqual(EstimateTakeoffActions.calculateAssemblyPriceLaborSuccess(<any>{ calculated: <any>{} }));
    });

    it('should provide a notification when the calculation failed', () => {
      const stateService: StateService = TestBed.inject(StateService);
      stateService.isPriceLaborSplitEnabled$ = of(true);
      const estimateItemService = TestBed.inject(EstimateLineItemService);
      const lineItemfacade = TestBed.inject(EstimateTakeoffFacade);

      const errorMessage = { message: 'Server error' };
      estimateItemService.calculateLengthCountAssemblyPriceLabor = jasmine
        .createSpy('calculateLengthCountAssemblyPriceLabor')
        .and.returnValue(throwError(errorMessage));
      lineItemfacade.selectedLineItem$ = of({
        isAssembly: true,
        assemblyLength: 5,
        assemblyCount: 7,
      } as EstimateLineItem);

      const translocoService = TestBed.inject(TranslocoService);
      spyOn(translocoService, 'translate')
        .withArgs('estimateTakeoff.addItem.assemblyPriceLaborCalculationError')
        .and.returnValue('Assembly Price Labor Calculation Error');

      const toastService = TestBed.inject(ToastService);
      spyOn(toastService, 'error');

      const effect = TestBed.inject(EstimateTakeoffAssembliesEffects);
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
      stateService.isPriceLaborSplitEnabled$ = of(true);
      const estimateItemService = TestBed.inject(EstimateLineItemService);
      const lineItemfacade = TestBed.inject(EstimateTakeoffFacade);

      estimateItemService.calculateLengthCountAssemblyPriceLabor = jasmine
        .createSpy('calculateLengthCountAssemblyPriceLabor')
        .and.returnValue(of({}));
      lineItemfacade.selectedLineItem$ = of({
        isAssembly: true,
        assemblyLength: 10,
        assemblyCount: 2,
        children: [
          { id: '123', quantity: 3 },
          { id: '1234', quantity: 5 },
        ],
      } as EstimateLineItem);

      const effect = TestBed.inject(EstimateTakeoffAssembliesEffects);
      effect.calculateLengthCountAssemblyPriceLabor$.subscribe(
        () => {},
        () => {}
      );
      actions$.next(
        EstimateTakeoffActions.updateAssemblyComponentItem({
          updates: {
            assemblyItem: { id: '123', assemblyLength: 10, assemblyCount: 3 } as EstimateLineItem,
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
        } as EstimateLineItem,
        false,
        true
      );
    });
  });

  describe('calculateLengthCountAssemblyPriceLabor$ with deleteAssemblyComponentItem', () => {
    it('should calculate assembly price/labor information for the selected assembly when the one assembly item deleted', () => {
      const stateService: StateService = TestBed.inject(StateService);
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
      } as EstimateLineItem;
      lineItemfacade.selectedLineItem$ = of(selectedLineItem as EstimateLineItem);

      const effect = TestBed.inject(EstimateTakeoffAssembliesEffects);
      effect.calculateLengthCountAssemblyPriceLabor$.subscribe(
        () => {},
        () => {}
      );
      actions$.next(
        EstimateTakeoffActions.deleteAssemblyComponentItem({
          updates: { assemblyItem: { id: '12345' } as EstimateLineItem, assemblyType: AssemblyType.Count },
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
      } as EstimateLineItem;
      lineItemfacade.selectedLineItem$ = of(selectedLineItem as EstimateLineItem);

      const effect = TestBed.inject(EstimateTakeoffAssembliesEffects);
      effect.calculateLengthCountAssemblyPriceLabor$.subscribe(
        () => {},
        () => {}
      );
      actions$.next(
        EstimateTakeoffActions.addAssemblyComponentItem({
          updates: { assemblyItem: { id: '12' } as EstimateLineItem, assemblyType: AssemblyType.Length },
        })
      );

      expect(estimateItemService.calculateLengthCountAssemblyPriceLabor).toHaveBeenCalledWith(
        selectedLineItem,
        false,
        true
      );
    });
  });
});
