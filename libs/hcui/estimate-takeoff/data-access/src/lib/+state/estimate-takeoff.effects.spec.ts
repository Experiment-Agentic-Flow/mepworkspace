import { EstimateLineItemService } from '../services/estimate-line-item.service';
import { TestBed } from '@angular/core/testing';
import { EMPTY, of, ReplaySubject, throwError } from 'rxjs';
import { provideMockActions } from '@ngrx/effects/testing';
import { EstimateTakeoffEffects } from './estimate-takeoff.effects';
import * as EstimateTakeoffActions from './estimate-takeoff.actions';
import { EstimateLineItem } from '@hcworkspace/data-models/estimate-models';
import { TranslocoService, TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { ToastService } from '@hcworkspace/utils-common';
import { EstimateTakeoffFacade } from './estimate-takeoff.facade';
import { MockService } from 'ng-mocks';

describe('EstimateTakeoffEffects', () => {
  let actions$: ReplaySubject<any>;

  beforeEach(() => {
    actions$ = new ReplaySubject(1);
    const estimateItemServiceStub = MockService(EstimateLineItemService, {
      calculateAssemblyPriceLabor() {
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
      reloadItems() {},
    });

    const estimateTakeoffFacadeStub = MockService(EstimateTakeoffFacade, {
      selectedLineItem$: EMPTY,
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

    it('should dispatch setAssemblyDescriptionAlreadyExists action when there is an error thrown by estimateItemService.createEstimateLineItem() and selected item is an assembly', () => {
      actions$.next(EstimateTakeoffActions.createLineItem({ item: <any>{ isAssembly: true } }));
      const estimateItemService = TestBed.inject(EstimateLineItemService);

      const errorMessage = { message: 'Server error', status: 409 };
      spyOn(estimateItemService, 'createEstimateLineItem').and.returnValue(throwError(errorMessage));

      const toastServiceStub = TestBed.inject(ToastService);
      const createToastSpy = spyOn(toastServiceStub, 'error');

      const effect = TestBed.inject(EstimateTakeoffEffects);

      effect.createEstimateLineItem$.subscribe((result) => {
        expect(createToastSpy).toHaveBeenCalledTimes(1);
        expect(result).toEqual(EstimateTakeoffActions.setIsAssemblyDescriptionUniqueError({ isError: true }));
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
      const estimateItemService = TestBed.inject(EstimateLineItemService);
      const lineItemfacade = TestBed.inject(EstimateTakeoffFacade);

      estimateItemService.calculateAssemblyPriceLabor = jasmine
        .createSpy('calculateAssemblyPriceLabor')
        .and.returnValue(of({}));
      lineItemfacade.selectedLineItem$ = of(<any>{ isAssembly: true, quantity: 3 });

      const effect = TestBed.inject(EstimateTakeoffEffects);
      effect.calculateAssemblyPriceLabour$.subscribe();
      actions$.next(EstimateTakeoffActions.updateSelectedLineItemQuantity({ quantity: 3 }));

      expect(estimateItemService.calculateAssemblyPriceLabor).toHaveBeenCalledWith(3, {
        isAssembly: true,
        quantity: 3,
      });
    });

    it('should NOT calculate assembly price/labor information when a non-assembly line item quantity is changed', () => {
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

    it('should  calculate assembly price/labor information when the quantity is 0', () => {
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
    it('should call deleteEstimateLineItem() method and dispatch deleteLineItemSuccess() action when service result is valid', () => {
      const estimateItem: EstimateLineItem = <any>{ id: '1' };
      const estimateItemService = TestBed.inject(EstimateLineItemService);
      const serviceSpy = spyOn(estimateItemService, 'deleteEstimateLineItem').and.returnValue(of(true));

      const toastServiceStub = TestBed.inject(ToastService);
      const createToastSpy = spyOn(toastServiceStub, 'success');

      actions$.next(EstimateTakeoffActions.deleteLineItem({ itemId: '12345' }));
      const effect = TestBed.inject(EstimateTakeoffEffects);

      const emits = [];
      effect.deleteEstimateLineItem$.subscribe((action) => emits.push(action));

      expect(emits[0]).toEqual(EstimateTakeoffActions.deleteLineItemSuccess());
      expect(serviceSpy).toHaveBeenCalledWith('12345');
    });

    it('should dispatch estimateTakeoffError action when there is an error thrown by estimateItemService.deleteEstimateLineItem()', () => {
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

  describe('deleteLineItemSuccess$', () => {
    it('should call reloadItems() method and dispatch deleteLineItemReloadSuccess()', () => {
      const estimateItemService = TestBed.inject(EstimateLineItemService);
      const serviceSpy = spyOn(estimateItemService, 'reloadItems');

      actions$.next(EstimateTakeoffActions.deleteLineItemSuccess());
      const effect = TestBed.inject(EstimateTakeoffEffects);

      const emits = [];
      effect.deleteEstimateLineItemSuccess$.subscribe((action) => emits.push(action));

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

  describe('calculateAssemblyPriceLabour$ with updateAssemblyItem', () => {
    it('should calculate assembly price/labor information for the selected assembly when the quantity of any assembly item changed', () => {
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

      expect(estimateItemService.calculateAssemblyPriceLabor).toHaveBeenCalledWith(10, {
        quantity: 10,
        isAssembly: true,
        children: [
          { id: '123', quantity: 3 },
          { id: '1234', quantity: 5 },
        ],
      });
    });

    it('should  calculate assembly price/labor information when Assembly quantity is 0', () => {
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

      expect(estimateItemService.calculateAssemblyPriceLabor).toHaveBeenCalledWith(10, {
        quantity: 10,
        isAssembly: true,
        children: [
          { id: '123', quantity: 3 },
          { id: '1234', quantity: 5 },
        ],
      });
    });
  });

  describe('calculateAssemblyPriceLabour$ with addAssemblyItem', () => {
    it('should calculate assembly price/labor information for the selected assembly when the assembly item is added', () => {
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

      expect(estimateItemService.calculateAssemblyPriceLabor).toHaveBeenCalledWith(1, {
        quantity: 1,
        isAssembly: true,
        children: [
          { id: '123', quantity: 3 },
          { id: '1234', quantity: 5 },
          { id: '12345', quantity: 10 },
        ],
      });
    });
  });

  describe('saveLineItem$', () => {
    it('should dispatch cacheLineItemToCreate action', () => {
      actions$.next(EstimateTakeoffActions.saveLineItem({ node: <any>{}, estimateItem: <any>{} }));

      const effect = TestBed.inject(EstimateTakeoffEffects);

      const emits = [];
      effect.saveLineItem$.subscribe((result) => emits.push(result));

      expect(emits[0]).toEqual(EstimateTakeoffActions.cacheLineItemToCreate({ lineItem: <any>{}, node: <any>{} }));
    });
  });

  describe('buildLineItem$', () => {
    it('should dispatch createLineItem action with an estimate line item without wbs information', () => {
      const estimateLineItem = <any>{ id: '1234', isAssembly: false };
      actions$.next(EstimateTakeoffActions.buildLineItem({ estimateLineItem: estimateLineItem, wbsNodes: [] }));

      const effect = TestBed.inject(EstimateTakeoffEffects);

      const emits = [];
      effect.buildLineItem$.subscribe((result) => emits.push(result));

      expect(emits[0]).toEqual(EstimateTakeoffActions.createLineItem({ item: estimateLineItem }));
    });

    it('should set wbs information for Base WBS on the estimate line item and dispatch createLineItem action', () => {
      const estimateLineItem = <any>{ id: '1234', isAssembly: false };
      const workBreakdown = <any>{
        id: '11',
        nodeName: 'node11_test',
        treeId: 'tr11',
        treeName: 'Work Breakdown',
        forestId: 'forest_test',
      };
      const wbsNodes = [workBreakdown];
      actions$.next(EstimateTakeoffActions.buildLineItem({ estimateLineItem: estimateLineItem, wbsNodes: wbsNodes }));

      const effect = TestBed.inject(EstimateTakeoffEffects);

      const emits = [];
      effect.buildLineItem$.subscribe((result) => emits.push(result));

      const expectedEstimateLineItem = <any>{
        id: estimateLineItem.id,
        isAssembly: false,
        workBreakdown1: workBreakdown.nodeName,
        wbsMetadata: {
          workBreakdown1: {
            nodeId: workBreakdown.id,
            forestId: workBreakdown.forestId,
            treeId: workBreakdown.treeId,
          },
        },
      };

      expect(emits[0]).toEqual(EstimateTakeoffActions.createLineItem({ item: expectedEstimateLineItem }));
    });

    it('should set wbs information for PRO WBS on the estimate line item and dispatch createLineItem action', () => {
      const estimateLineItem = <any>{ id: '1234', isAssembly: false };
      const workBreakdown2 = <any>{
        id: '12',
        nodeName: 'node12_test',
        treeId: 'tr12',
        treeName: 'WorkBreakdown2',
        forestId: 'forest_test',
      };
      const workBreakdown3 = <any>{
        id: '13',
        nodeName: 'node13_test',
        treeId: 'tr13',
        treeName: 'WorkBreakdown3',
        forestId: 'forest_test',
      };
      const wbsNodes = [workBreakdown2, workBreakdown3];
      actions$.next(EstimateTakeoffActions.buildLineItem({ estimateLineItem: estimateLineItem, wbsNodes: wbsNodes }));

      const effect = TestBed.inject(EstimateTakeoffEffects);

      const emits = [];
      effect.buildLineItem$.subscribe((result) => emits.push(result));

      const expectedEstimateLineItem = <any>{
        id: estimateLineItem.id,
        isAssembly: false,
        workBreakdown2: workBreakdown2.nodeName,
        workBreakdown3: workBreakdown3.nodeName,
        wbsMetadata: {
          workBreakdown2: {
            nodeId: workBreakdown2.id,
            forestId: workBreakdown2.forestId,
            treeId: workBreakdown2.treeId,
          },
          workBreakdown3: {
            nodeId: workBreakdown3.id,
            forestId: workBreakdown3.forestId,
            treeId: workBreakdown3.treeId,
          },
        },
      };

      expect(emits[0]).toEqual(EstimateTakeoffActions.createLineItem({ item: expectedEstimateLineItem }));
    });

    it('should set wbs information for assemblies items on the estimate line item and dispatch createLineItem action', () => {
      const estimateLineItem = <any>{ id: '1234', isAssembly: true, children: [{ id: '11' }] };
      const workBreakdown3 = <any>{
        id: '13',
        nodeName: 'node13_test',
        treeId: 'tr13',
        treeName: 'WorkBreakdown3',
        forestId: 'forest_test',
      };
      const workBreakdown4 = <any>{
        id: '14',
        nodeName: 'node14_test',
        treeId: 'tr14',
        treeName: 'WorkBreakdown4',
        forestId: 'forest_test',
      };
      const wbsNodes = [workBreakdown3, workBreakdown4];
      actions$.next(EstimateTakeoffActions.buildLineItem({ estimateLineItem: estimateLineItem, wbsNodes: wbsNodes }));

      const effect = TestBed.inject(EstimateTakeoffEffects);

      const emits = [];
      effect.buildLineItem$.subscribe((result) => emits.push(result));

      const expectedEstimateLineItem = <any>{
        id: estimateLineItem.id,
        isAssembly: true,
        children: [
          {
            id: estimateLineItem.children[0].id,
            workBreakdown3: workBreakdown3.nodeName,
            workBreakdown4: workBreakdown4.nodeName,
            wbsMetadata: {
              workBreakdown3: {
                nodeId: workBreakdown3.id,
                forestId: workBreakdown3.forestId,
                treeId: workBreakdown3.treeId,
              },
              workBreakdown4: {
                nodeId: workBreakdown4.id,
                forestId: workBreakdown4.forestId,
                treeId: workBreakdown4.treeId,
              },
            },
          },
        ],
        workBreakdown3: workBreakdown3.nodeName,
        workBreakdown4: workBreakdown4.nodeName,
        wbsMetadata: {
          workBreakdown3: {
            nodeId: workBreakdown3.id,
            forestId: workBreakdown3.forestId,
            treeId: workBreakdown3.treeId,
          },
          workBreakdown4: {
            nodeId: workBreakdown4.id,
            forestId: workBreakdown4.forestId,
            treeId: workBreakdown4.treeId,
          },
        },
      };

      expect(emits[0]).toEqual(EstimateTakeoffActions.createLineItem({ item: expectedEstimateLineItem }));
    });

    it('should not set wbs information for assemblies items when children array is undefined', () => {
      const estimateLineItem = <any>{ id: '1234', isAssembly: true };
      const workBreakdown4 = <any>{
        id: '14',
        nodeName: 'node14_test',
        treeId: 'tr14',
        treeName: 'WorkBreakdown4',
        forestId: 'forest_test',
      };
      const wbsNodes = [workBreakdown4];
      actions$.next(EstimateTakeoffActions.buildLineItem({ estimateLineItem: estimateLineItem, wbsNodes: wbsNodes }));

      const effect = TestBed.inject(EstimateTakeoffEffects);

      const emits = [];
      effect.buildLineItem$.subscribe((result) => emits.push(result));

      const expectedEstimateLineItem = <any>{
        id: estimateLineItem.id,
        isAssembly: true,
        workBreakdown4: workBreakdown4.nodeName,
        wbsMetadata: {
          workBreakdown4: {
            nodeId: workBreakdown4.id,
            forestId: workBreakdown4.forestId,
            treeId: workBreakdown4.treeId,
          },
        },
      };

      expect(emits[0]).toEqual(EstimateTakeoffActions.createLineItem({ item: expectedEstimateLineItem }));
    });
  });
});
