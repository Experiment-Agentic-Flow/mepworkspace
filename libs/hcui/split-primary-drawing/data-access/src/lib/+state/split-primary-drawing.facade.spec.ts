import { TestBed } from '@angular/core/testing';
import { Store } from '@ngrx/store';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { EMPTY, of } from 'rxjs';
import * as primaryDrawingActions from './split-primary-drawing.actions';
import { SplitPrimaryDrawingFacade } from './split-primary-drawing.facade';
import { PrimaryDrawingPartialState, initialState } from './split-primary-drawing.reducer';
import { primaryDrawingQuery } from './split-primary-drawing.selector';

describe('PrimaryDrawingFacade', () => {
  let facade: SplitPrimaryDrawingFacade;
  let store: MockStore<PrimaryDrawingPartialState>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [SplitPrimaryDrawingFacade, provideMockStore({ initialState })],
    });

    store = TestBed.inject(Store) as MockStore<PrimaryDrawingPartialState>;
  });

  it('should be created', () => {
    facade = TestBed.inject(SplitPrimaryDrawingFacade);
    expect(facade).toBeTruthy();
  });

  it('should dispatch primaryDrawingDetached action', () => {
    facade = TestBed.inject(SplitPrimaryDrawingFacade);
    const spy = spyOn(store, 'dispatch');

    facade.splitPrimaryDrawing();

    expect(spy).toHaveBeenCalledWith(primaryDrawingActions.splitPrimaryDrawing());
  });

  it('should dispatch primaryDrawingCombined action', () => {
    facade = TestBed.inject(SplitPrimaryDrawingFacade);
    const spy = spyOn(store, 'dispatch');

    facade.combinePrimaryDrawing();

    expect(spy).toHaveBeenCalledWith(primaryDrawingActions.combinePrimaryDrawing());
  });

  it('should select isPrimaryDrawingDetached$', () => {
    spyOn(store, 'select').and.callFake((selector) => {
      if (selector === primaryDrawingQuery.getIsPrimaryDrawingDetached) {
        return of(true);
      }
      return EMPTY;
    });
    const facadeStub = TestBed.inject(SplitPrimaryDrawingFacade);

    const emits = [];
    facadeStub.isPrimaryDrawingDetached$.subscribe((isDetached) => {
      emits.push(isDetached);
    });

    expect(emits[0]).toEqual(true);
  });

  it('should dispatch setIsPrimaryDrawingDetached action', () => {
    facade = TestBed.inject(SplitPrimaryDrawingFacade);
    const spy = spyOn(store, 'dispatch');

    facade.setIsPrimaryDrawingDetached();

    expect(spy).toHaveBeenCalledWith(primaryDrawingActions.setIsPrimaryDrawingDetached());
  });
});
