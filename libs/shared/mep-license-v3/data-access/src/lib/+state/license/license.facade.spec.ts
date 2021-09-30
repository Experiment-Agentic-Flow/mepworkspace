import { TestBed } from '@angular/core/testing';
import { Store } from '@ngrx/store';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { EMPTY, of } from 'rxjs';
import { LicenseFacade } from './license.facade';
import { LicensePartialState, LicenseState } from './license.reducer';
import { licenseQuery } from './license.selectors';
import * as LicenseActions from './license.actions';

describe('LicenseFacade', () => {
  let store: MockStore<LicensePartialState>;
  let facade: LicenseFacade;

  beforeEach(() => {
    const ERROR_MSG = 'No Error Available';
    const initialState: LicenseState = {
      loaded: true,
      error: ERROR_MSG,
      license: null,
    };

    TestBed.configureTestingModule({
      imports: [],
      providers: [
        LicenseFacade,
        provideMockStore({
          initialState,
        }),
      ],
    });
    store = TestBed.inject(Store) as MockStore<LicensePartialState>;
  });

  it('loaded$ should return true if licenses are loaded', () => {
    spyOn(store, 'select').and.callFake((selector) => {
      console.log('hit');
      if (selector === licenseQuery.getLicenseLoaded) {
        return of(true);
      }
      return EMPTY;
    });

    facade = new LicenseFacade(store);
    expect(facade.loaded$).toBeDefined();

    const emits = [];
    facade.loaded$.subscribe((loadStatus) => {
      emits.push(loadStatus);
    });

    expect(emits).not.toBeNull();
    expect(emits.length).toEqual(1);
  });

  it('newCustomerSelection() should dispatch a NewCustomerSelection action', () => {
    const facade = TestBed.inject(LicenseFacade);
    const store = TestBed.inject(Store);
    spyOn(store, 'dispatch');

    facade.newCustomerSelection(<any>{ accountId: '1' });

    expect(store.dispatch).toHaveBeenCalledWith( LicenseActions.NewCustomerSelection(<any>{ accountId: '1' }));
  });

  it('sameCustomerSelection() should dispatch a SameCustomerSelection action', () => {
    const facade = TestBed.inject(LicenseFacade);
    const store = TestBed.inject(Store);
    const dispatchSpy = spyOn(store, 'dispatch').and.callThrough();

    facade.sameCustomerSelection();

    const action = dispatchSpy.calls.first().args[0];
    expect(action).toEqual(jasmine.any(LicenseActions.SameCustomerSelection));

  });
});
