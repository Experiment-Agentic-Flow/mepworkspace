import { TestBed } from '@angular/core/testing';
import { provideMockActions } from '@ngrx/effects/testing';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { ReplaySubject } from 'rxjs';
import { TakeoffLaborFacade } from './takeoff-labor.facade';
import * as TakeoffLaborQuery from './takeoff-labor.selectors';
import { TakeoffLabor } from '@hcworkspace/hcui/takeoff/core/model';
import * as TakeoffLaborActions from './takeoff-labor.actions';
import { CoreTakeoffPartialState } from '../core-takeoff.reducer';
import { Action, Store } from '@ngrx/store';

describe('TakeoffLaborFacade', () => {
  let actions$: ReplaySubject<Action>;
  let store: MockStore<CoreTakeoffPartialState>;

  beforeEach(() => {
    actions$ = new ReplaySubject(1);
    TestBed.configureTestingModule({
      imports: [],
      providers: [TakeoffLaborFacade, provideMockStore({}), provideMockActions(() => actions$)],
    });
    store = TestBed.inject(Store) as MockStore<CoreTakeoffPartialState>;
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

  it('laborHoursUpdated() should dispatch laborHoursUpdated action', () => {
    const dispatchSpy = jest.spyOn(store, 'dispatch');
    const subject = TestBed.inject(TakeoffLaborFacade);

    subject.laborHoursUpdated(3);

    expect(dispatchSpy).toHaveBeenCalledWith(TakeoffLaborActions.laborHoursUpdated({ labor: 3 }));
  });

  it('laborUnitUpdated() should dispatch laborUnitUpdated action', () => {
    const dispatchSpy = jest.spyOn(store, 'dispatch');
    const subject = TestBed.inject(TakeoffLaborFacade);

    subject.laborQuantityUpdated(3);

    expect(dispatchSpy).toHaveBeenCalledWith(TakeoffLaborActions.laborQuantityUpdated({ laborUnit: 3 }));
  });

  it('laborHoursCleared() should dispatch laborHoursCleared action', () => {
    const dispatchSpy = jest.spyOn(store, 'dispatch');
    const subject = TestBed.inject(TakeoffLaborFacade);

    subject.laborHoursCleared();

    expect(dispatchSpy).toHaveBeenCalledWith(TakeoffLaborActions.laborHoursCleared());
  });

  it('laborQuantityCleared() should dispatch laborUnitCleared action', () => {
    const dispatchSpy = jest.spyOn(store, 'dispatch');
    const subject = TestBed.inject(TakeoffLaborFacade);

    subject.laborQuantityCleared();

    expect(dispatchSpy).toHaveBeenCalledWith(TakeoffLaborActions.laborQuantityCleared());
  });
});
