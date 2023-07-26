import { TestBed } from '@angular/core/testing';
import { Catalog, ItemMeasureType } from '@hcworkspace/data-models/estimate-models';
import { provideMockActions } from '@ngrx/effects/testing';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { BehaviorSubject, ReplaySubject } from 'rxjs';
import * as TakeoffActions from './shared-takeoff.actions';
import * as TakeoffMeasureActions from './takeoff-measure/takeoff-measure.actions';
import { SharedTakeoffFacade } from './shared-takeoff.facade';
import * as TakeoffSelectors from './shared-takeoff.selectors';

describe('SharedTakeoffFacade', () => {
  let actions$: ReplaySubject<any>;

  beforeEach(() => {
    actions$ = new ReplaySubject(1);
    TestBed.configureTestingModule({
      imports: [],
      providers: [SharedTakeoffFacade, provideMockStore({ }), provideMockActions(() => actions$)],
    });
  });

  afterEach(() => {
    TestBed.inject(MockStore).resetSelectors();
  });

  describe('activeTakeoff$', () => {
    it('should emit the currently active takeoff', () => {
      const activeTakeoff = <any>{
        count: 1,
        length: 2,
        measureType: ItemMeasureType.Length,
      };

      const storeMock = TestBed.inject(MockStore);
      storeMock.overrideSelector(TakeoffSelectors.getTakeoff, activeTakeoff);

      const subject = TestBed.inject(SharedTakeoffFacade);
      const emits = [];
      subject.activeTakeoff$.subscribe((takeoff) => emits.push(takeoff));

      expect(emits[0]).toEqual(activeTakeoff);
    });

    it('should emit when there is no currently active takeoff', () => {
      const storeMock = TestBed.inject(MockStore);
      storeMock.overrideSelector(TakeoffSelectors.getTakeoff, null);

      const subject = TestBed.inject(SharedTakeoffFacade);
      const emits = [];
      subject.activeTakeoff$.subscribe((takeoff) => emits.push(takeoff));

      expect(emits[0]).toEqual(null);
    });
  });

  describe('measureTypeChanged$', () => {
    it('should emit when the measureType is changed', () => {      
      const subject = TestBed.inject(SharedTakeoffFacade);
      const emits = [];

      subject.measureTypeChanged$.subscribe((measureType) => emits.push(measureType));

      actions$.next(
        TakeoffActions.measureTypeChanged({measureType: ItemMeasureType.Count})
      );

      expect(emits[0]).toEqual({ measureType: 'count', type: '[Shared Takeoff] Measure Type Changed' });
    });

    it('should emit when the measureType is selected', () => {      
      const subject = TestBed.inject(SharedTakeoffFacade);
      const emits = [];

      subject.measureTypeChanged$.subscribe((measureType) => emits.push(measureType));

      actions$.next(
        TakeoffMeasureActions.measureTypeSelected({measureType: ItemMeasureType.Count})
      );

      expect(emits[0]).toEqual({ measureType: 'count', type: '[Shared Takeoff Measure] Measure Type Selected' });
    });

  });

  describe('takeoffStarted$', () => {
    it('should emit when takeoff details have been loaded', () => {
      const activeTakeoff = <any>{ count: 1, length: 2 };

      const storeMock = TestBed.inject(MockStore);
      storeMock.overrideSelector(TakeoffSelectors.getTakeoff, activeTakeoff);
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

    it('should NOT continue to emit when takeoff details change', () => {
      const takeofSubject = new BehaviorSubject(<any>{ count: 1, length: 2 });


      const storeMock = TestBed.inject(MockStore);
      spyOn(storeMock, 'select').and.returnValue(takeofSubject.asObservable());

      const subject = TestBed.inject(SharedTakeoffFacade);
      const emits = [];

      subject.takeoffStarted$.subscribe((success) => emits.push(success));

      actions$.next(
        TakeoffActions.takeoffDetailsLoaded(<any>{
          catalog: Catalog.AssemblyLibrary,
          itemId: '',
        })
      );

      takeofSubject.next({ count: 2, length: 2 });

      expect(emits.length).toEqual(1);
      expect(emits[0]).toEqual({ count: 1, length: 2 });
    });
  });

  describe('takeoffSuccess$', () => {
    it('should emit when the takeoff commit was successful', () => {
      const subject = TestBed.inject(SharedTakeoffFacade);
      const emits = [];

      subject.takeoffSuccess$.subscribe((emit) => emits.push(emit));

      actions$.next(
        TakeoffActions.takeoffCommitSuccess()
      );

      expect(emits.length).toEqual(1);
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

  describe('measureTypeChanged', () => {
    it('should dispatch an action to update the measureType', () => {
      const storeMock = TestBed.inject(MockStore);
      storeMock.dispatch = jasmine.createSpy('dispatch');

      const subject = TestBed.inject(SharedTakeoffFacade);
      subject.measureTypeChanged(ItemMeasureType.Count);

      expect(storeMock.dispatch).toHaveBeenCalledWith(TakeoffActions.measureTypeChanged({ measureType: ItemMeasureType.Count }));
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

  describe('updateTakeoffCatalogNumber', () => {
    it('should dispatch an action to update catalog number', () => {
      const storeMock = TestBed.inject(MockStore);
      storeMock.dispatch = jasmine.createSpy('dispatch');

      const catalogNumber ="1234"
      const subject = TestBed.inject(SharedTakeoffFacade);
      subject.updateTakeoffCatalogNumber(catalogNumber);

      expect(storeMock.dispatch).toHaveBeenCalledWith(TakeoffActions.updateTakeoffCatalogNumber({catalogNumber}));
    });
  });

  describe('updateTakeoffDescription', () => {
    it('should dispatch an action to update description', () => {
      const storeMock = TestBed.inject(MockStore);
      storeMock.dispatch = jasmine.createSpy('dispatch');

      const description ="desc"
      const subject = TestBed.inject(SharedTakeoffFacade);
      subject.updateTakeoffDescription(description);

      expect(storeMock.dispatch).toHaveBeenCalledWith(TakeoffActions.updateTakeoffDescription({description}));
    });
  });

  describe('updateTakeoffItemType', () => {
    it('should dispatch an action to update item type', () => {
      const storeMock = TestBed.inject(MockStore);
      storeMock.dispatch = jasmine.createSpy('dispatch');

      const itemType ="itemType"
      const subject = TestBed.inject(SharedTakeoffFacade);
      subject.updateTakeoffItemType(itemType);
      
      expect(storeMock.dispatch).toHaveBeenCalledWith(TakeoffActions.updateTakeoffItemType({itemType}));
    });
  });

  describe('updateTakeoffManufacturer', () => {
    it('should dispatch an action to update manufacturer', () => {
      const storeMock = TestBed.inject(MockStore);
      storeMock.dispatch = jasmine.createSpy('dispatch');

      const manufacturer ="manufacturer";
      const subject = TestBed.inject(SharedTakeoffFacade);
      subject.updateTakeoffManufacturer(manufacturer);

      expect(storeMock.dispatch).toHaveBeenCalledWith(TakeoffActions.updateTakeoffManufacturer({manufacturer}));
    });
  });
});
