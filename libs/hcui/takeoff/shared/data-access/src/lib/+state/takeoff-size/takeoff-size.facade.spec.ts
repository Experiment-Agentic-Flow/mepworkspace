import { TestBed } from '@angular/core/testing';
import { TakeoffSize } from '@hcworkspace/hcui/takeoff/shared/model';
import { Store } from '@ngrx/store';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { of } from 'rxjs';
import * as TakeoffSizeActions from './takeoff-size.actions';
import { TakeoffSizeFacade } from './takeoff-size.facade';
import { TakeoffSizeState } from './takeoff-size.reducer';
import * as TakeoffSizeQuery from './takeoff-size.selectors';

describe('TakeoffSizeFacade', () => {
  let store: MockStore<TakeoffSizeState>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [],
      providers: [TakeoffSizeFacade, provideMockStore({})],
    });

    store = TestBed.inject(Store) as MockStore<TakeoffSizeState>;
    spyOn(store, 'dispatch');
  });

  it('should be created', () => {
    const subject = TestBed.inject(TakeoffSizeFacade);
    expect(subject).toBeTruthy();
  });

  it('should get the currently active takeoff size model', () => {
    const size = {
      firstSize: '100cm',
      secondSize: '1',
      thirdSize: '247 cm',
    } as TakeoffSize;
    spyOn(store, 'select').and.callFake((selector) => {
      if (selector === TakeoffSizeQuery.getTakeoffSize) {
        return of(size);
      }
    });
    const facade = TestBed.inject(TakeoffSizeFacade);

    const emits = [];
    facade.takeoffSize$.subscribe((size) => emits.push(size));

    expect(emits[0]).toEqual(size);
  });

  it('firstSizeUpdated() should dispatch takeoffFirstSizeUpdated action', () => {
    const takeoffSizeFacade = TestBed.inject(TakeoffSizeFacade);

    takeoffSizeFacade.firstSizeUpdated('123');

    expect(store.dispatch).toHaveBeenCalledWith(TakeoffSizeActions.takeoffFirstSizeUpdated({ size: '123' }));
  });

  it('secondSizeUpdated() should dispatch takeoffFirstSecondUpdated action', () => {
    const takeoffSizeFacade = TestBed.inject(TakeoffSizeFacade);

    takeoffSizeFacade.secondSizeUpdated('123');

    expect(store.dispatch).toHaveBeenCalledWith(TakeoffSizeActions.takeoffSecondSizeUpdated({ size: '123' }));
  });

  it('thirdSizeUpdated() should dispatch takeoffThirdSizeUpdated action', () => {
    const takeoffSizeFacade = TestBed.inject(TakeoffSizeFacade);

    takeoffSizeFacade.thirdSizeUpdated('123');

    expect(store.dispatch).toHaveBeenCalledWith(TakeoffSizeActions.takeoffThirdSizeUpdated({ size: '123' }));
  });
});
