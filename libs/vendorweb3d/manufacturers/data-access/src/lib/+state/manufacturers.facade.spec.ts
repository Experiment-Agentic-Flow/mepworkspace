import { TestBed } from '@angular/core/testing';
import { Store } from '@ngrx/store';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { ReplaySubject } from 'rxjs';
import { Vendorweb3dManufacturersFacade } from './manufacturers.facade';
import { ManufacturersPartialState } from './manufacturers.reducer';
import { provideMockActions } from '@ngrx/effects/testing';
import * as ManufacturersActions from './manufacturers.actions';

describe('ManufacturersFacade', () => {
  let actions$: ReplaySubject<{ pageNum: number; pageSize: number; apiVer: string }>;
  let store: MockStore<ManufacturersPartialState>;
  let manufacturersFacade: Vendorweb3dManufacturersFacade;

  beforeEach(() => {
    actions$ = new ReplaySubject(1);

    TestBed.configureTestingModule({
      providers: [Vendorweb3dManufacturersFacade, provideMockStore(), provideMockActions(() => actions$)],
    });

    store = TestBed.inject(Store) as MockStore<ManufacturersPartialState>;
    manufacturersFacade = TestBed.inject(Vendorweb3dManufacturersFacade);
    jest.spyOn(store, 'dispatch');
  });

  afterEach(() => {
    TestBed.inject(MockStore).resetSelectors();
  });

  it('should be created', () => {
    expect(manufacturersFacade).toBeTruthy();
  });

  it('loadManufacturersData should dispatch appropriate action', () => {
    const props = {
      pageNum: null,
      pageSize: null,
      apiVer: null,
    };

    manufacturersFacade.loadManufacturersData();

    expect(store.dispatch).toHaveBeenCalledWith(ManufacturersActions.loadManufacturers(props));
  });

  it('resetState should dispatch resetState action', () => {
    manufacturersFacade.resetState();

    expect(store.dispatch).toHaveBeenCalledWith(ManufacturersActions.resetState());
  });
});
