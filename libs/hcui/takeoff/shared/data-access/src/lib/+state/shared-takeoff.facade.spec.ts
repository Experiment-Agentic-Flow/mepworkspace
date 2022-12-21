import { provideMockStore, MockStore } from '@ngrx/store/testing';
import { TestBed } from '@angular/core/testing';
import { Store } from '@ngrx/store';
import { SharedTakeoffPartialState, SharedTakeoffState } from './shared-takeoff.reducer';
import { SharedTakeoffFacade } from './shared-takeoff.facade';
import * as TakeoffActions from './shared-takeoff.actions';
import { Actions } from '@ngrx/effects';
import { Catalog, ItemMeasureType } from '@hcworkspace/data-models/estimate-models';

describe('SharedTakeoffFacade', () => {
  const initialState: SharedTakeoffState = {
    activeTakeoff: undefined,
    isTakeoffQuantityReadOnly: false,
    isTakeoffPanelOpen: false,
  };

  let actions = new Actions();
  let store: MockStore<SharedTakeoffPartialState>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [],
      providers: [
        SharedTakeoffFacade,
        provideMockStore({
          initialState,
        }),
      ],
    });
    store = TestBed.inject(Store) as MockStore<SharedTakeoffPartialState>;
  });

  it('takeoffStarted() should dispatch start takeoff action', () => {
    const dispatchSpy = spyOn(store, 'dispatch').and.callThrough();
    const sharedTakeoffFacade = new SharedTakeoffFacade(actions, store);

    sharedTakeoffFacade.takeoffStarted(Catalog.Topaz, '', '', '', '', ItemMeasureType.Count);
    const action = dispatchSpy.calls.first().args[0];

    expect(action).toEqual(
      TakeoffActions.startTakeoff({
        catalog: Catalog.Topaz,
        description: '',
        itemId: '',
        itemType: '',
        manufacturer: '',
        measureType: ItemMeasureType.Count,
      })
    );
  });

  it('updateTakeoffCount() should dispatch updateTakeoffCount action', () => {
    const dispatchSpy = spyOn(store, 'dispatch').and.callThrough();
    const sharedTakeoffFacade = new SharedTakeoffFacade(actions, store);

    sharedTakeoffFacade.updateTakeoffCount(123);
    const action = dispatchSpy.calls.first().args[0];

    expect(action).toEqual(TakeoffActions.updateTakeoffCount({ count: 123 }));
  });

  it('updateTakeoffLength() should dispatch updateTakeoffLength action', () => {
    const dispatchSpy = spyOn(store, 'dispatch').and.callThrough();
    const sharedTakeoffFacade = new SharedTakeoffFacade(actions, store);

    sharedTakeoffFacade.updateTakeoffLength(123);
    const action = dispatchSpy.calls.first().args[0];

    expect(action).toEqual(TakeoffActions.updateTakeoffLength({ length: 123 }));
  });

  it('cancelTakeoff() should dispatch cancelTakeoff action', () => {
    const dispatchSpy = spyOn(store, 'dispatch').and.callThrough();
    const sharedTakeoffFacade = new SharedTakeoffFacade(actions, store);

    sharedTakeoffFacade.cancelTakeoff();
    const action = dispatchSpy.calls.first().args[0];

    expect(action).toEqual(TakeoffActions.cancelTakeoff());
  });

  it('commitTakeoff() should dispatch commitTakeoff action', () => {
    const dispatchSpy = spyOn(store, 'dispatch').and.callThrough();
    const sharedTakeoffFacade = new SharedTakeoffFacade(actions, store);

    sharedTakeoffFacade.commitTakeoff();
    const action = dispatchSpy.calls.first().args[0];

    expect(action).toEqual(TakeoffActions.commitTakeoff());
  });
});
