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

describe('EstimateTakeoffEffects', () => {
  let actions$: Observable<any>;
  let effect: EstimateTakeoffEffects;

  let estimateItemService: EstimateLineItemService = <any>{
    addItem() {},
    createLuckinsItemWithPrice() {},
    createEstimateLineItem() {},
  };

  const logsFacade: LogsFacade = <any>{
    saveLog() {},
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [NxModule.forRoot()],
      providers: [
        EstimateTakeoffEffects,
        { provide: EstimateLineItemService, useFactory: () => estimateItemService },
        { provide: LogsFacade, useFactory: () => logsFacade },
        provideMockActions(() => actions$),
      ],
    });

    effect = TestBed.inject(EstimateTakeoffEffects);
  });

  it('should be created', () => {
    effect = TestBed.inject(EstimateTakeoffEffects);
    expect(effect).toBeTruthy();
  });

  describe('fetchLuckinsItemPrice$', () => {
    it('should call createLuckinsItemWithPrice() method and dispatch setSelectedEstimateLineItem() action when service result is valid', () => {
      let estimateItem: EstimateLineItem = <any>{};
      estimateItem.unitPrice = 1;
      estimateItemService = TestBed.inject(EstimateLineItemService);
      const serviceSpy = spyOn(estimateItemService, 'createLuckinsItemWithPrice').and.returnValue(of(estimateItem));

      actions$ = hot('a', { a: EstimateTakeoffActions.fetchLuckinsItemPrice({ item: estimateItem }) });
      effect = TestBed.inject(EstimateTakeoffEffects);

      expect(effect.fetchLuckinsItemPrice$).toBeObservable(
        hot('a', { a: EstimateTakeoffActions.setSelectedEstimateLineItem({ item: estimateItem }) })
      );

      expect(serviceSpy).toHaveBeenCalledTimes(1);
    });

    it('should dispatch estimateTakeoffError action when there is an error thrown by estimateItemService.createLuckinsItemWithPrice()', fakeAsync(() => {
      actions$ = of(EstimateTakeoffActions.fetchLuckinsItemPrice({ item: <any>{} }));
      estimateItemService = TestBed.inject(EstimateLineItemService);

      const errorMessage = { message: 'Server error' };
      const serviceSpy = spyOn(estimateItemService, 'createLuckinsItemWithPrice').and.returnValue(
        cold('#', {}, errorMessage)
      );

      effect = TestBed.inject(EstimateTakeoffEffects);

      const emits = [];
      effect.fetchLuckinsItemPrice$.subscribe((result) => {
        emits.push(result);
        expect(result).toEqual(EstimateTakeoffActions.estimateTakeoffError());
      });
      tick();

      expect(serviceSpy).toHaveBeenCalledTimes(1);
    }));
  });

  describe('createEstimateLineItem$', () => {
    it('should call createEstimateLineItem() method and dispatch createEstimateLineItemSuccess() action when service result is valid', () => {
      let estimateItem: EstimateLineItem = <any>{ id: '1' };
      estimateItemService = TestBed.inject(EstimateLineItemService);
      const serviceSpy = spyOn(estimateItemService, 'createEstimateLineItem').and.returnValue(of(estimateItem));

      actions$ = hot('a', { a: EstimateTakeoffActions.createEstimateLineItem({ item: estimateItem }) });
      effect = TestBed.inject(EstimateTakeoffEffects);

      expect(effect.createEstimateLineItem$).toBeObservable(
        hot('a', { a: EstimateTakeoffActions.createEstimateLineItemSuccess({ item: estimateItem }) })
      );

      expect(serviceSpy).toHaveBeenCalledTimes(1);
    });

    it('should dispatch createEstimateLineItemError action when there is an error thrown by estimateItemService.createEstimateLineItem()', fakeAsync(() => {
      actions$ = of(EstimateTakeoffActions.createEstimateLineItem({ item: <any>{} }));
      estimateItemService = TestBed.inject(EstimateLineItemService);

      const errorMessage = { message: 'Server error' };
      const serviceSpy = spyOn(estimateItemService, 'createEstimateLineItem').and.returnValue(
        cold('#', {}, errorMessage)
      );

      effect = TestBed.inject(EstimateTakeoffEffects);

      const emits = [];
      effect.createEstimateLineItem$.subscribe((result) => {
        emits.push(result);
        expect(result).toEqual(EstimateTakeoffActions.createEstimateLineItemError());
      });
      tick();

      expect(serviceSpy).toHaveBeenCalledTimes(1);
    }));
  });
});
