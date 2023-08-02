import { TestBed } from '@angular/core/testing';
import { provideMockActions } from '@ngrx/effects/testing';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { ReplaySubject } from 'rxjs';
import { TakeoffLaborFacade } from './takeoff-labor.facade';
import * as TakeoffLaborQuery from './takeoff-labor.selectors';
import { TakeoffLabor } from '@hcworkspace/hcui/takeoff/shared/model';
import * as TakeoffLaborActions from './takeoff-labor.actions';
import { SharedTakeoffPartialState } from '../shared-takeoff.reducer';
import { Action, Store } from '@ngrx/store';

describe('TakeoffLaborFacade', () => {
  let actions$: ReplaySubject<Action>;
  let store: MockStore<SharedTakeoffPartialState>;

  beforeEach(() => {
    actions$ = new ReplaySubject(1);
    TestBed.configureTestingModule({
      imports: [],
      providers: [TakeoffLaborFacade, provideMockStore({ }), provideMockActions(() => actions$)],
    });
    store = TestBed.inject(Store) as MockStore<SharedTakeoffPartialState>;
  });

  afterEach(() => {
    TestBed.inject(MockStore).resetSelectors();
  });

  it('should be created', () => {
    const subject = TestBed.inject(TakeoffLaborFacade);
    expect(subject).toBeTruthy();
  });

  describe('takeoffLabor$', () => {
    it('should emit the currently active takeoffs labor model', () => {
      const labor = <TakeoffLabor>{
        labor: 24.77,
        laborQuantity: 1,
        laborTotal: 247.7,
      };
      const storeMock = TestBed.inject(MockStore);
      storeMock.overrideSelector(TakeoffLaborQuery.getTakeoffLabor, labor);
      const subject = TestBed.inject(TakeoffLaborFacade);

      const emits = [];
      subject.takeoffLabor$.subscribe((labor) => emits.push(labor));

      expect(emits[0]).toEqual(labor);
    });
  });

  it('updateLabor() should dispatch updateLabor action', () => {
    const dispatchSpy = spyOn(store, 'dispatch');
    const subject = TestBed.inject(TakeoffLaborFacade);

    subject.updateLabor(3);

    expect(dispatchSpy).toHaveBeenCalledWith(TakeoffLaborActions.updateLabor({ labor: 3 }));
  });

  it('updateLaborUnit() should dispatch updateLaborUnit action', () => {
    const dispatchSpy = spyOn(store, 'dispatch');
    const subject = TestBed.inject(TakeoffLaborFacade);

    subject.updateLaborUnit(3);

    expect(dispatchSpy).toHaveBeenCalledWith(TakeoffLaborActions.updateLaborUnit({ laborUnit: 3 }));
  });

  it('laborCleared() should dispatch laborCleared action', () => {
    const dispatchSpy = spyOn(store, 'dispatch');
    const subject = TestBed.inject(TakeoffLaborFacade);

    subject.laborCleared();

    expect(dispatchSpy).toHaveBeenCalledWith(TakeoffLaborActions.laborCleared());
  });

  it('laborUnitCleared() should dispatch laborUnitCleared action', () => {
    const dispatchSpy = spyOn(store, 'dispatch');
    const subject = TestBed.inject(TakeoffLaborFacade);

    subject.laborUnitCleared();

    expect(dispatchSpy).toHaveBeenCalledWith(TakeoffLaborActions.laborUnitCleared());
  });
});
