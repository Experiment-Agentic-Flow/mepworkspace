import { TestBed } from '@angular/core/testing';
import { Catalog, ItemMeasureType } from '@hcworkspace/data-models/estimate-models';
import { provideMockActions } from '@ngrx/effects/testing';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { ReplaySubject } from 'rxjs';
import * as TakeoffActions from './shared-takeoff.actions';
import { SharedTakeoffFacade } from './shared-takeoff.facade';
import { SharedTakeoffState } from './shared-takeoff.reducer';
import * as TakeoffSelectors from './shared-takeoff.selectors';

describe('SharedTakeoffFacade', () => {
  let actions$: ReplaySubject<any>;
  const initialState: SharedTakeoffState = {
    activeTakeoff: undefined,
    isTakeoffMeasureTypeReadOnly: false,
    isTakeoffPanelOpen: false,
    isLoaded: false,
  };

  beforeEach(() => {
    actions$ = new ReplaySubject(1);
    TestBed.configureTestingModule({
      imports: [],
      providers: [SharedTakeoffFacade, provideMockStore({ initialState }), provideMockActions(() => actions$)],
    });
  });

  afterEach(() => {
    TestBed.inject(MockStore).resetSelectors();
  });

  it('takeoffContentSelected() should dispatch takeoff content selected action', () => {
    const storeMock = TestBed.inject(MockStore);
    const dispatchSpy = spyOn(storeMock, 'dispatch');

    const sharedTakeoffFacade = TestBed.inject(SharedTakeoffFacade);
    sharedTakeoffFacade.takeoffContentSelected(Catalog.Topaz, '');

    expect(dispatchSpy).toHaveBeenCalledWith(
      TakeoffActions.contentSelected({
        catalog: Catalog.Topaz,
        itemId: '',
      })
    );
  });

  describe('activeTakeoff$', () => {
    it('should emit the currently active takeoff', () => {
      const activeTakeoff = <any>{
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

    it('should emit when there is no currently active takeoff', () => {
      const storeMock = TestBed.inject(MockStore);
      storeMock.overrideSelector(TakeoffSelectors.getActiveTakeoff, null);

      const subject = TestBed.inject(SharedTakeoffFacade);
      const emits = [];
      subject.activeTakeoff$.subscribe((takeoff) => emits.push(takeoff));

      expect(emits[0]).toEqual(null);
    });
  });

  describe('takeoffStarted$', () => {
    it('should emit when takeoff details have been loaded', () => {
      const activeTakeoff = <any>{ count: 1, length: 2 };

      const storeMock = TestBed.inject(MockStore);
      storeMock.overrideSelector(TakeoffSelectors.getActiveTakeoff, activeTakeoff);
      const subject = TestBed.inject(SharedTakeoffFacade);
      const emits = [];

      subject.takeoffStarted$.subscribe((success) => emits.push(success));

      actions$.next(
        TakeoffActions.takeoffDetailsLoaded(<any>{
          catalog: Catalog.AssemblyLibrary,
          itemId: '',
        })
      );

      expect(emits[0]).toEqual(activeTakeoff);
    });
  });

  describe('isTakeoffLoaded$', () => {
    it('should emit whether or not an active takeoff has been loaded', () => {
      const storeMock = TestBed.inject(MockStore);
      storeMock.overrideSelector(TakeoffSelectors.getIsTakeoffLoaded, true);
      const subject = TestBed.inject(SharedTakeoffFacade);
      const emits = [];

      subject.isTakeoffLoaded$.subscribe((success) => emits.push(success));

      actions$.next(
        TakeoffActions.takeoffDetailsLoaded(<any>{
          catalog: Catalog.AssemblyLibrary,
          itemId: '',
        })
      );

      expect(emits[0]).toEqual(true);
    });
  });

  describe('updateTakeoffCount', () => {
    it('should dispatch an action to update the takeoff count', () => {
      const storeMock = TestBed.inject(MockStore);
      storeMock.dispatch = jasmine.createSpy('dispatch');

      const subject = TestBed.inject(SharedTakeoffFacade);
      subject.updateTakeoffCount(1);

      expect(storeMock.dispatch).toHaveBeenCalledWith(TakeoffActions.updateTakeoffCount({ quantity: 1 }));
    });
  });

  describe('updateTakeoffLength', () => {
    it('should dispatch an action to update the takeoff length', () => {
      const storeMock = TestBed.inject(MockStore);
      storeMock.dispatch = jasmine.createSpy('dispatch');

      const subject = TestBed.inject(SharedTakeoffFacade);
      subject.updateTakeoffLength(1);

      expect(storeMock.dispatch).toHaveBeenCalledWith(TakeoffActions.updateTakeoffLength({ quantity: 1 }));
    });
  });

  describe('cancelTakeoff', () => {
    it('should dispatch an action to cancel takeoff', () => {
      const storeMock = TestBed.inject(MockStore);
      storeMock.dispatch = jasmine.createSpy('dispatch');

      const subject = TestBed.inject(SharedTakeoffFacade);
      subject.cancelTakeoff();

      expect(storeMock.dispatch).toHaveBeenCalledWith(TakeoffActions.cancelTakeoff());
    });
  });

  describe('commitTakeoff', () => {
    it('should dispatch an action to commit takeoff', () => {
      const storeMock = TestBed.inject(MockStore);
      storeMock.dispatch = jasmine.createSpy('dispatch');

      const subject = TestBed.inject(SharedTakeoffFacade);
      subject.commitTakeoff();

      expect(storeMock.dispatch).toHaveBeenCalledWith(TakeoffActions.commitTakeoff());
    });
  });
});
