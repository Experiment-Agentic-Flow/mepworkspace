import { EstimateLineItemService } from '../services/estimate-line-item.service';
import { TestBed } from '@angular/core/testing';
import { of, ReplaySubject, throwError } from 'rxjs';
import { provideMockActions } from '@ngrx/effects/testing';
import { NxModule } from '@nrwl/angular';
import { EstimateTakeoffEffects } from './estimate-takeoff.effects';
import * as EstimateTakeoffActions from './estimate-takeoff.actions';
import { EstimateLineItem } from '@hcworkspace/data-models/estimate-models';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { ToastService } from '@hcworkspace/utils-common';
import { EstimateTakeoffFacade } from './estimate-takeoff.facade';
import { MockService } from 'ng-mocks';

describe('EstimateTakeoffEffects', () => {
  let actions$ = new ReplaySubject(1);
  let effect: EstimateTakeoffEffects;

  beforeEach(() => {
    let estimateItemService: EstimateLineItemService = <any>{
      addItem() {},
      createLuckinsItemWithPrice() {},
      createEstimateLineItem() {},
    };

    let toastServiceStub: ToastService = <any>{
      success(): any {},
      error(message: string) { }
    };

    TestBed.configureTestingModule({
      imports: [NxModule.forRoot(), TranslocoTestingModule],
      providers: [
        EstimateTakeoffEffects,
        { provide: EstimateLineItemService, useFactory: () => estimateItemService },
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
        { provide: ToastService, useFactory: () => toastServiceStub },
        { provide: EstimateTakeoffFacade, useValue: MockService(EstimateTakeoffFacade) },
        provideMockActions(() => actions$),
      ],
    });

    effect = TestBed.inject(EstimateTakeoffEffects);
  });

  it('should be created', () => {
    effect = TestBed.inject(EstimateTakeoffEffects);
    expect(effect).toBeTruthy();
  });

  describe('createEstimateLineItem$', () => {
    it('should call createEstimateLineItem() method and dispatch createEstimateLineItemSuccess() action when service result is valid', () => {
      const estimateItem: EstimateLineItem = <any>{ id: '1' };
      const estimateItemService = TestBed.inject(EstimateLineItemService);
      const serviceSpy = spyOn(estimateItemService, 'createEstimateLineItem').and.returnValue(of(estimateItem));

      const toastServiceStub = TestBed.inject(ToastService);
      const createToastSpy = spyOn(toastServiceStub, 'success');

      actions$.next(EstimateTakeoffActions.createEstimateLineItem({ item: estimateItem }));
      effect = TestBed.inject(EstimateTakeoffEffects);

      const emits = [];
      effect.createEstimateLineItem$.subscribe(action => emits.push(action));
      expect(emits[0]).toEqual(EstimateTakeoffActions.createEstimateLineItemSuccess({ item: estimateItem }));

      expect(serviceSpy).toHaveBeenCalledTimes(1);
      expect(createToastSpy).toHaveBeenCalledTimes(1);
    });

    it('should dispatch estimateTakeoffError action when there is an error thrown by estimateItemService.createEstimateLineItem()', () => {
      actions$.next(EstimateTakeoffActions.createEstimateLineItem({ item: <any>{} }));
      const estimateItemService = TestBed.inject(EstimateLineItemService);

      const errorMessage = { message: 'Server error' };
      spyOn(estimateItemService, 'createEstimateLineItem').and.returnValue(throwError(errorMessage))

      const toastServiceStub = TestBed.inject(ToastService);
      const createToastSpy = spyOn(toastServiceStub, 'error');

      effect = TestBed.inject(EstimateTakeoffEffects);

      const emits = [];
      effect.createEstimateLineItem$.subscribe((result) => {
        emits.push(result);
        expect(createToastSpy).toHaveBeenCalledTimes(1);
        expect(result).toEqual(EstimateTakeoffActions.estimateTakeoffError());
      });
    });
  });

  describe('takeAssemblyQuantityChanged$', () => {
    it('should calculate assembly price labor information for the selected assembly when the quantity is changed', () => {
      const estimateItemService = TestBed.inject(EstimateLineItemService);
      const lineItemfacade = TestBed.inject(EstimateTakeoffFacade);

      estimateItemService.calculateAssemblyPriceLabor = jasmine.createSpy('calculateAssemblyPriceLabor');
      lineItemfacade.selectedEstimateLineItem$ = of(<any>{

      });

      actions$.next(EstimateTakeoffActions.takeoffQuantityChanged({ quantity: 3 }));
      effect = TestBed.inject(EstimateTakeoffEffects);

      effect.takeoffAssemblyQuantityChanged$.subscribe();

      expect(estimateItemService.calculateAssemblyPriceLabor).toHaveBeenCalledWith(3, {});
    });

    it('should NOT calculate assembly price labor information when a non-assembly line item quantity is changed', () => {

    });

    it('should NOT calculate assembly price labor information when the quantity is 0', () => {

    });

    it('should dispatch the calculated price labor information when the calculation succeeded', () => {

    });

    it('should provide a notification when the calculation failed', () => {

    });

    it('should dispatch a failure action when the calculation failed', () => {

    });
  });
});
