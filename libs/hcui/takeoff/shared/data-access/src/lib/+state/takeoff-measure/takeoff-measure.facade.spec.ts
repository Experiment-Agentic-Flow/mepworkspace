import { TestBed } from '@angular/core/testing';
import { ItemMeasureType } from '@hcworkspace/data-models/estimate-models';
import { provideMockActions } from '@ngrx/effects/testing';
import { Store } from '@ngrx/store';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { ReplaySubject } from 'rxjs';
import { SharedTakeoffPartialState, SharedTakeoffState } from '../shared-takeoff.reducer';
import * as TakeoffActions from '../shared-takeoff.actions';
import * as TakeoffMeasureActions from './takeoff-measure.actions';
import { TakeoffMeasureFacade } from './takeoff-measure.facade';

describe('TakeoffMeasureFacade', () => {
  const initialState: SharedTakeoffState = {
    activeTakeoff: undefined,
    isTakeoffMeasureTypeReadOnly: false,
    isTakeoffPanelOpen: false,
    isLoaded: false,
  };

  let store: MockStore<SharedTakeoffPartialState>;
  let actions$: ReplaySubject<any>;

  beforeEach(() => {
    actions$ = new ReplaySubject(1);
    TestBed.configureTestingModule({
      imports: [],
      providers: [
        TakeoffMeasureFacade,
        provideMockStore({
          initialState,
        }),
        provideMockActions(() => actions$),
      ],
    });
    store = TestBed.inject(Store) as MockStore<SharedTakeoffPartialState>;
  });

  it('countUpdated() should dispatch takeoffCountUpdated action', () => {
    actions$.next(TakeoffActions.updateTakeoffCount({ quantity: 1 }));

    const dispatchSpy = spyOn(store, 'dispatch').and.callThrough();
    const takeoffMeasureFacade = new TakeoffMeasureFacade(store, actions$);

    takeoffMeasureFacade.countUpdated(123);

    expect(dispatchSpy).toHaveBeenCalledWith(TakeoffMeasureActions.takeoffCountUpdated({ count: 123 }));
  });

  it('lengthUpdated() should dispatch takeoffLengthUpdated action', () => {
    actions$.next(TakeoffActions.updateTakeoffLength({ quantity: 1 }));

    const dispatchSpy = spyOn(store, 'dispatch').and.callThrough();
    const takeoffMeasureFacade = new TakeoffMeasureFacade(store, actions$);

    takeoffMeasureFacade.lengthUpdated(123);

    expect(dispatchSpy).toHaveBeenCalledWith(TakeoffMeasureActions.takeoffLengthUpdated({ length: 123 }));
  });

  it('measureTypeSelected() should dispatch measureTypeSelected action', () => {
    const dispatchSpy = spyOn(store, 'dispatch').and.callThrough();
    const takeoffMeasureFacade = new TakeoffMeasureFacade(store, actions$);

    takeoffMeasureFacade.measureTypeSelected(ItemMeasureType.Length);

    expect(dispatchSpy).toHaveBeenCalledWith(
      TakeoffMeasureActions.measureTypeSelected({ measureType: ItemMeasureType.Length })
    );
  });

  it('takeoffCountCleared() should dispatch takeoffCountCleared action', () => {
    const dispatchSpy = spyOn(store, 'dispatch').and.callThrough();
    const takeoffMeasureFacade = new TakeoffMeasureFacade(store, actions$);

    takeoffMeasureFacade.takeoffCountCleared();

    expect(dispatchSpy).toHaveBeenCalledWith(TakeoffMeasureActions.takeoffCountCleared());
  });

  it('takeoffLengthCleared() should dispatch takeoffLengthCleared action', () => {
    const dispatchSpy = spyOn(store, 'dispatch').and.callThrough();
    const takeoffMeasureFacade = new TakeoffMeasureFacade(store, actions$);

    takeoffMeasureFacade.takeoffLengthCleared();

    expect(dispatchSpy).toHaveBeenCalledWith(TakeoffMeasureActions.takeoffLengthCleared());
  });
});
