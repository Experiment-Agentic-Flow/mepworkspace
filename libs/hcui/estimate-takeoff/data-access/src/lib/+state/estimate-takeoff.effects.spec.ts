import { cold } from '@nrwl/angular/testing';
import { EstimateLineItem } from './../models/estimate-line-item';
import { EstimateLineItemService } from '../services/estimate-line-item.service';
import { fakeAsync, TestBed, tick } from '@angular/core/testing';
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

  describe('addItem$', () => {
    it('should call addItem() method and dispatch addItemSuccess() action when service result is valid', fakeAsync(() => {
      let estimateItem: EstimateLineItem = <any>{};
      actions$ = of(EstimateTakeoffActions.addEstimateLineItem({ estimateLineItem: estimateItem }));
      estimateItemService = TestBed.inject(EstimateLineItemService);

      estimateItem.id = '123-inserted-in-db';
      const serviceSpy = spyOn(estimateItemService, 'addItem').and.returnValue(of(estimateItem));

      effect = TestBed.inject(EstimateTakeoffEffects);

      const result = [];
      effect.$addItem.subscribe(res => {
        result.push(res);
        expect(res).toEqual(EstimateTakeoffActions.addEstimateLineItemSuccess({ isItemAdded: true }));
      });
      tick();

      expect(serviceSpy).toHaveBeenCalledTimes(1);
    }));

    it('should call addItem() method and throw an Error when service result is undefined', fakeAsync(() => {
      actions$ = of(EstimateTakeoffActions.addEstimateLineItem({ estimateLineItem: <any>{} }));
      estimateItemService = TestBed.inject(EstimateLineItemService);
      const serviceSpy = spyOn(estimateItemService, 'addItem').and.returnValue(of(undefined));
      effect = TestBed.inject(EstimateTakeoffEffects);

      const errors = [];
      effect.$addItem.subscribe(res => {
        errors.push(res);
      });

      tick();

      expect(serviceSpy).toHaveBeenCalledTimes(1);
    }));

    it('should call addItem() method and throwError when service result.id is undefined', fakeAsync(() => {
      actions$ = of(EstimateTakeoffActions.addEstimateLineItem({ estimateLineItem: <any>{} }));
      estimateItemService = TestBed.inject(EstimateLineItemService);
      const expectedResult = <EstimateLineItem>{
        id: undefined
      };
      const serviceSpy = spyOn(estimateItemService, 'addItem').and.returnValue(of(expectedResult));
      effect = TestBed.inject(EstimateTakeoffEffects);

      const errors = [];
      effect.$addItem.subscribe(res => {
        errors.push(res);
      });

      tick();

      expect(serviceSpy).toHaveBeenCalledTimes(1);
    }));

    it('should dispatch estimateTakeoffError action when there is an error thrown by estimateItemService.addItem()', fakeAsync(() => {
      actions$ = of(EstimateTakeoffActions.addEstimateLineItem({ estimateLineItem: <any>{} }));
      estimateItemService = TestBed.inject(EstimateLineItemService);

      const errorMessage = { message: 'Server error' };
      const serviceSpy = spyOn(estimateItemService, 'addItem').and.returnValue(cold('#', {}, errorMessage));
      effect = TestBed.inject(EstimateTakeoffEffects);

      const emissions = [];
      effect.$addItem.subscribe(result => {
        emissions.push(result);
        expect(result).toEqual(EstimateTakeoffActions.estimateTakeoffError());
      });
      tick();

      expect(serviceSpy).toHaveBeenCalledTimes(1);
    }));
  });
});
