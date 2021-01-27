import { hot } from '@nrwl/angular/testing';
import { EstimateLineItem } from './../models/estimate-line-item';
import { EstimateLineItemService } from '../services/estimate-line-item.service';
import { TestBed } from '@angular/core/testing';
import { Observable, of } from 'rxjs';
import { provideMockActions } from '@ngrx/effects/testing';
import { NxModule } from '@nrwl/angular';
import { EstimateTakeoffEffects } from './estimate-takeoff.effects';
import { LogsFacade } from '@hcworkspace/logger';
import * as EstimateTakeoffActions from './estimate-takeoff.actions';

describe('EstimateTakeoffEffects', () => {
  let actions$: Observable<any>;
  let effect: EstimateTakeoffEffects;

  let estimateItemService: EstimateLineItemService = <any>{
    addItem() {}
  };

  const logsFacade: LogsFacade = <any>{
    saveLog() {}
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [NxModule.forRoot()],
      providers: [
        EstimateTakeoffEffects,
        { provide: EstimateLineItemService, useFactory: () => estimateItemService },
        { provide: LogsFacade, useFactory: () => logsFacade },
        provideMockActions(() => actions$)
      ]
    });

    effect = TestBed.inject(EstimateTakeoffEffects);
  });

  it('should be created', () => {
    effect = TestBed.inject(EstimateTakeoffEffects);
    expect(effect).toBeTruthy();
  });

  describe('addEstimateLineItem$', () => {
    it('should call addItem() method and dispatch addEstimateLineItemSuccess() action when service result is valid', () => {
      let estimateItem: EstimateLineItem = <any>{};
      actions$ = hot('a', { a: EstimateTakeoffActions.addEstimateLineItem({ estimateLineItem: estimateItem }) });

      estimateItemService = TestBed.inject(EstimateLineItemService);

      estimateItem.id = '123-inserted-in-db';
      const serviceSpy = spyOn(estimateItemService, 'addItem').and.returnValue(of(estimateItem));

      effect = TestBed.inject(EstimateTakeoffEffects);

      expect(effect.addEstimateLineItem$).toBeObservable(hot('a', { a: EstimateTakeoffActions.addEstimateLineItemSuccess({ isItemAdded: true })}));

      expect(serviceSpy).toHaveBeenCalledTimes(1);
    });

    it('should call addItem() method and throw an Error when service result is undefined', () => {
      actions$ = hot('a', { a: EstimateTakeoffActions.addEstimateLineItem({ estimateLineItem: <any>{} })});

      estimateItemService = TestBed.inject(EstimateLineItemService);
      const serviceSpy = spyOn(estimateItemService, 'addItem').and.returnValue(of(undefined));

      const logsFacade = TestBed.inject(LogsFacade);
      const logsFacadeSpy = spyOn(logsFacade, 'saveLog');

      effect = TestBed.inject(EstimateTakeoffEffects);

      expect(effect.addEstimateLineItem$).toBeObservable(hot('a', { a: EstimateTakeoffActions.estimateTakeoffError() }));

      expect(serviceSpy).toHaveBeenCalledTimes(1);
      expect(logsFacadeSpy).toHaveBeenCalledWith('There was a server error and takeoff item result is not valid.','error');
    });

    it('should call addItem() method and throw an Error when service result.id is undefined', () => {
      actions$ = hot('a', { a: EstimateTakeoffActions.addEstimateLineItem({ estimateLineItem: <any>{} })});

      estimateItemService = TestBed.inject(EstimateLineItemService);
      const expectedResult = <EstimateLineItem>{
        id: undefined
      };
      const serviceSpy = spyOn(estimateItemService, 'addItem').and.returnValue(of(expectedResult));

      const logsFacade = TestBed.inject(LogsFacade);
      const logsFacadeSpy = spyOn(logsFacade, 'saveLog');

      effect = TestBed.inject(EstimateTakeoffEffects);

      expect(effect.addEstimateLineItem$).toBeObservable(hot('a', { a: EstimateTakeoffActions.estimateTakeoffError() }));

      expect(serviceSpy).toHaveBeenCalledTimes(1);
      expect(logsFacadeSpy).toHaveBeenCalledWith('There was a server error and takeoff item result is not valid.','error');
    });
  });
});
