import { cold, hot } from '@nrwl/angular/testing';
import { EstimateLineItemService } from '../services/estimate-line-item.service';
import { fakeAsync, TestBed, tick } from '@angular/core/testing';
import { Observable, of } from 'rxjs';
import { provideMockActions } from '@ngrx/effects/testing';
import { NxModule } from '@nrwl/angular';
import { EstimateTakeoffEffects } from './estimate-takeoff.effects';
import { LogsFacade } from '@hcworkspace/logger';
import * as EstimateTakeoffActions from './estimate-takeoff.actions';
import { EstimateLineItem } from '@hcworkspace/data-models/estimate-models';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { ToastService } from '@hcworkspace/utils-common';

describe('EstimateTakeoffEffects', () => {
  let actions$: Observable<any>;
  let effect: EstimateTakeoffEffects;

  beforeEach(() => {
    let estimateItemService: EstimateLineItemService = <any>{
      addItem() {},
      createLuckinsItemWithPrice() {},
      createEstimateLineItem() {},
    };

    const logsFacade: LogsFacade = <any>{
      saveLog() {},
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
        { provide: LogsFacade, useFactory: () => logsFacade },
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
        { provide: ToastService, useFactory: () => toastServiceStub },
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

      actions$ = hot('a', { a: EstimateTakeoffActions.createEstimateLineItem({ item: estimateItem }) });
      effect = TestBed.inject(EstimateTakeoffEffects);

      expect(effect.createEstimateLineItem$).toBeObservable(
        hot('a', { a: EstimateTakeoffActions.createEstimateLineItemSuccess({ item: estimateItem }) })
      );

      expect(serviceSpy).toHaveBeenCalledTimes(1);
      expect(createToastSpy).toHaveBeenCalledTimes(1);
    });

    it('should dispatch estimateTakeoffError action when there is an error thrown by estimateItemService.createEstimateLineItem()', fakeAsync(() => {
      actions$ = of(EstimateTakeoffActions.createEstimateLineItem({ item: <any>{} }));
      const estimateItemService = TestBed.inject(EstimateLineItemService);

      const errorMessage = { message: 'Server error' };
      const serviceSpy = spyOn(estimateItemService, 'createEstimateLineItem').and.returnValue(
        cold('#', {}, errorMessage)
      );

      const toastServiceStub = TestBed.inject(ToastService);
      const createToastSpy = spyOn(toastServiceStub, 'error');

      effect = TestBed.inject(EstimateTakeoffEffects);

      const emits = [];
      effect.createEstimateLineItem$.subscribe((result) => {
        emits.push(result);
        expect(createToastSpy).toHaveBeenCalledTimes(1);
        expect(result).toEqual(EstimateTakeoffActions.estimateTakeoffError());
      });
      tick();

      expect(serviceSpy).toHaveBeenCalledTimes(1);
    }));
  });
});
