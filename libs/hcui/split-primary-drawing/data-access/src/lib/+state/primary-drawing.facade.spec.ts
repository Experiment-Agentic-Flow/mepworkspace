import { TestBed } from '@angular/core/testing';
import { Store } from '@ngrx/store';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { EMPTY, of } from 'rxjs';
import * as primaryDrawingActions from './primary-drawing.actions';
import { PrimaryDrawingFacade } from './primary-drawing.facade';
import { PrimaryDrawingPartialState, initialState } from './primary-drawing.reducer';
import { primaryDrawingQuery } from './primary-drawing.selector';

describe('PrimaryDrawingFacade', () => {
  let facade: PrimaryDrawingFacade;
  let store: MockStore<PrimaryDrawingPartialState>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [PrimaryDrawingFacade, provideMockStore({ initialState })],
    });

    store = TestBed.inject(Store) as MockStore<PrimaryDrawingPartialState>;
  });

  it('should be created', () => {
    facade = TestBed.inject(PrimaryDrawingFacade);
    expect(facade).toBeTruthy();
  });

  it('should dispatch primaryDrawingDetached action', () => {
    facade = TestBed.inject(PrimaryDrawingFacade);
    const spy = spyOn(store, 'dispatch');

    facade.primaryDrawingDetached();

    expect(spy).toHaveBeenCalledWith(primaryDrawingActions.primaryDrawingDetached());
  });

  it('should dispatch primaryDrawingCombined action', () => {
    facade = TestBed.inject(PrimaryDrawingFacade);
    const spy = spyOn(store, 'dispatch');

    facade.primaryDrawingCombined();

    expect(spy).toHaveBeenCalledWith(primaryDrawingActions.primaryDrawingCombined());
  });

  it('should select isPrimaryDrawingDetached$', () => {
    spyOn(store, 'select').and.callFake((selector) => {
      if (selector === primaryDrawingQuery.getIsPrimaryDrawingDetached) {
        return of(true);
      }
      return EMPTY;
    });
    const facadeStub = TestBed.inject(PrimaryDrawingFacade);

    const emits = [];
    facadeStub.isPrimaryDrawingDetached$.subscribe((isDetached) => {
      emits.push(isDetached);
    });

    expect(emits[0]).toEqual(true);
  });
});
