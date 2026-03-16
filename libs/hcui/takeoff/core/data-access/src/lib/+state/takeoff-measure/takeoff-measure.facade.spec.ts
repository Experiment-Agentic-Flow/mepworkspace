import { TestBed } from '@angular/core/testing';
import { ItemMeasureType } from '@hcworkspace/data-models/estimate-models';
import { provideMockActions } from '@ngrx/effects/testing';
import { Store } from '@ngrx/store';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { ReplaySubject } from 'rxjs';
import { CoreTakeoffPartialState } from '../core-takeoff.reducer';
import * as TakeoffActions from '../core-takeoff.actions';
import * as TakeoffMeasureActions from './takeoff-measure.actions';
import { TakeoffMeasureFacade } from './takeoff-measure.facade';

describe('TakeoffMeasureFacade', () => {
  let store: MockStore<CoreTakeoffPartialState>;
  let actions$: ReplaySubject<any>;

  beforeEach(() => {
    actions$ = new ReplaySubject(1);
    TestBed.configureTestingModule({
      imports: [],
      providers: [TakeoffMeasureFacade, provideMockStore({}), provideMockActions(() => actions$)],
    });
    store = TestBed.inject(Store) as MockStore<CoreTakeoffPartialState>;
  });

  it('countUpdated() should dispatch countUpdated action', () => {
    actions$.next(TakeoffActions.updateTakeoffCount({ quantity: 1 }));

    const dispatchSpy = jest.spyOn(store, 'dispatch');
    const takeoffMeasureFacade = new TakeoffMeasureFacade(store, actions$);

    takeoffMeasureFacade.countUpdated(123);

    expect(dispatchSpy).toHaveBeenCalledWith(TakeoffMeasureActions.countUpdated({ quantity: 123 }));
  });

  it('lengthUpdated() should dispatch lengthUpdated action', () => {
    actions$.next(TakeoffActions.updateTakeoffLength({ quantity: 1 }));

    const dispatchSpy = jest.spyOn(store, 'dispatch');
    const takeoffMeasureFacade = new TakeoffMeasureFacade(store, actions$);

    takeoffMeasureFacade.lengthUpdated(123);

    expect(dispatchSpy).toHaveBeenCalledWith(TakeoffMeasureActions.lengthUpdated({ quantity: 123 }));
  });

  it('measureTypeSelected() should dispatch measureTypeSelected action', () => {
    const dispatchSpy = jest.spyOn(store, 'dispatch');
    const takeoffMeasureFacade = new TakeoffMeasureFacade(store, actions$);

    takeoffMeasureFacade.measureTypeSelected(ItemMeasureType.Length);

    expect(dispatchSpy).toHaveBeenCalledWith(
      TakeoffMeasureActions.measureTypeSelected({ measureType: ItemMeasureType.Length })
    );
  });

  it('countCleared() should dispatch countCleared action', () => {
    const dispatchSpy = jest.spyOn(store, 'dispatch');
    const takeoffMeasureFacade = new TakeoffMeasureFacade(store, actions$);

    takeoffMeasureFacade.countCleared();

    expect(dispatchSpy).toHaveBeenCalledWith(TakeoffMeasureActions.countCleared());
  });

  it('lengthCleared() should dispatch lengthCleared action', () => {
    const dispatchSpy = jest.spyOn(store, 'dispatch');
    const takeoffMeasureFacade = new TakeoffMeasureFacade(store, actions$);

    takeoffMeasureFacade.lengthCleared();

    expect(dispatchSpy).toHaveBeenCalledWith(TakeoffMeasureActions.lengthCleared());
  });

  it('parallelRunsUpdated() should dispatch parallelRunsUpdated action', () => {
    const dispatchSpy = jest.spyOn(store, 'dispatch');
    const takeoffMeasureFacade = new TakeoffMeasureFacade(store, actions$);

    takeoffMeasureFacade.parallelRunsUpdated(5);

    expect(dispatchSpy).toHaveBeenCalledWith(TakeoffMeasureActions.parallelRunsUpdated({ parallelRuns: 5 }));
  });
});
