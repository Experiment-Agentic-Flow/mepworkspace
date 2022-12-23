import { TestBed } from '@angular/core/testing';
import { Catalog, ItemMeasureType } from '@hcworkspace/data-models/estimate-models';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import * as TakeoffActions from './shared-takeoff.actions';
import { SharedTakeoffFacade } from './shared-takeoff.facade';
import { SharedTakeoffState } from './shared-takeoff.reducer';
import * as TakeoffSelectors from './shared-takeoff.selectors';

describe('SharedTakeoffFacade', () => {
  const initialState: SharedTakeoffState = {
    activeTakeoff: undefined,
    isTakeoffQuantityReadOnly: false,
    isTakeoffPanelOpen: false,
  };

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
  });

  afterEach(() => {
    TestBed.inject(MockStore).resetSelectors();
  });

  it('takeoffStarted() should dispatch start takeoff action', () => {
    const storeMock = TestBed.inject(MockStore);
    const dispatchSpy = spyOn(storeMock, 'dispatch');

    const sharedTakeoffFacade = TestBed.inject(SharedTakeoffFacade);
    sharedTakeoffFacade.takeoffStarted(Catalog.Topaz, '', '', '', '', ItemMeasureType.Count);

    expect(dispatchSpy).toHaveBeenCalledWith(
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

  describe('activeTakeoff$', () => {
    it('should emit the currently active takeoff', () => {
      const activeTakeoff = {
        count: 1,
        length: 2,
        measureType: ItemMeasureType.Length,
      };

      const storeMock = TestBed.inject(MockStore);
      storeMock.overrideSelector(TakeoffSelectors.getActiveTakeoff, activeTakeoff);

      const subject = TestBed.inject(SharedTakeoffFacade);
      const emits = [];
      subject.activeTakeoff$.subscribe((takeoff) => emits.push(takeoff));

      expect(emits[0]).toEqual(activeTakeoff);
    });

    it('should not emit when there is no currently active takeoff', () => {
      const storeMock = TestBed.inject(MockStore);
      storeMock.overrideSelector(TakeoffSelectors.getActiveTakeoff, null);

      const subject = TestBed.inject(SharedTakeoffFacade);
      const emits = [];
      subject.activeTakeoff$.subscribe((takeoff) => emits.push(takeoff));

      expect(emits.length).toEqual(0);
    });
  });
});
