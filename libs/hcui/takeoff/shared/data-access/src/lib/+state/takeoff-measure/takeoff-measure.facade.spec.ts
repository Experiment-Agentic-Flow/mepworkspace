import { provideMockStore, MockStore } from '@ngrx/store/testing';
import { TestBed } from '@angular/core/testing';
import { Store } from '@ngrx/store';
import { SharedTakeoffPartialState, SharedTakeoffState } from '../shared-takeoff.reducer';
import { TakeoffMeasureFacade } from './takeoff-measure.facade';
import * as TakeoffActions from '../shared-takeoff.actions';
import { ItemMeasureType } from '@hcworkspace/data-models/estimate-models';

describe('TakeoffMeasureFacade', () => {
  const initialState: SharedTakeoffState = {
    activeTakeoff: undefined,
    isTakeoffQuantityReadOnly: false,
    isTakeoffPanelOpen: false,
    isLoaded: false,
  };

  let store: MockStore<SharedTakeoffPartialState>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [],
      providers: [
        TakeoffMeasureFacade,
        provideMockStore({
          initialState,
        }),
      ],
    });
    store = TestBed.inject(Store) as MockStore<SharedTakeoffPartialState>;
  });

  it('countUpdated() should dispatch takeoffCountUpdated action', () => {
    const dispatchSpy = spyOn(store, 'dispatch').and.callThrough();
    const takeoffMeasureFacade = new TakeoffMeasureFacade(store);

    takeoffMeasureFacade.countUpdated(123);

    expect(dispatchSpy).toHaveBeenCalledWith(TakeoffActions.takeoffCountUpdated({ count: 123 }));
  });

  it('lengthUpdated() should dispatch takeoffLengthUpdated action', () => {
    const dispatchSpy = spyOn(store, 'dispatch').and.callThrough();
    const takeoffMeasureFacade = new TakeoffMeasureFacade(store);

    takeoffMeasureFacade.lengthUpdated(123);

    expect(dispatchSpy).toHaveBeenCalledWith(TakeoffActions.takeoffLengthUpdated({ length: 123 }));
  });

  it('measureTypeSelected() should dispatch measureTypeSelected action', () => {
    const dispatchSpy = spyOn(store, 'dispatch').and.callThrough();
    const takeoffMeasureFacade = new TakeoffMeasureFacade(store);

    takeoffMeasureFacade.measureTypeSelected(ItemMeasureType.Length);

    expect(dispatchSpy).toHaveBeenCalledWith(TakeoffActions.measureTypeSelected({ measureType: ItemMeasureType.Length }));
  });

  it('takeoffCountCleared() should dispatch takeoffCountCleared action', () => {
    const dispatchSpy = spyOn(store, 'dispatch').and.callThrough();
    const takeoffMeasureFacade = new TakeoffMeasureFacade(store);

    takeoffMeasureFacade.takeoffCountCleared();

    expect(dispatchSpy).toHaveBeenCalledWith(TakeoffActions.takeoffCountCleared());
  });

  it('takeoffLengthCleared() should dispatch takeoffLengthCleared action', () => {
    const dispatchSpy = spyOn(store, 'dispatch').and.callThrough();
    const takeoffMeasureFacade = new TakeoffMeasureFacade(store);

    takeoffMeasureFacade.takeoffLengthCleared();

    expect(dispatchSpy).toHaveBeenCalledWith(TakeoffActions.takeoffLengthCleared());
  });
});
