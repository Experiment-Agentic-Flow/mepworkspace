import { TestBed } from '@angular/core/testing';
import { Store } from '@ngrx/store';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { ReplaySubject } from 'rxjs';
import { Vendorweb3dManufacturersFacade } from './manufacturers.facade';
import { ManufacturersPartialState } from './manufacturers.reducer';
import { provideMockActions } from '@ngrx/effects/testing';

describe('ManufacturersFacade', () => {
  let actions$: ReplaySubject<any>;
  let store: MockStore<ManufacturersPartialState>;

  beforeEach(() => {
    actions$ = new ReplaySubject(1);

    TestBed.configureTestingModule({
      providers: [Vendorweb3dManufacturersFacade, provideMockStore(), provideMockActions(() => actions$)],
    });

    store = TestBed.inject(Store) as MockStore<ManufacturersPartialState>;
  });

  afterEach(() => {
    TestBed.inject(MockStore).resetSelectors();
  });

  it('should be created', () => {
    const manufacturersFacade = TestBed.inject(Vendorweb3dManufacturersFacade);
    expect(manufacturersFacade).toBeTruthy();
  });
});
