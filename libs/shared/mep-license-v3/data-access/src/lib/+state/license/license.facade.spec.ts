import { TestBed } from '@angular/core/testing';
import { Store } from '@ngrx/store';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { EMPTY, of } from 'rxjs';
import { LicenseFacade } from './license.facade';
import { LicensePartialState, LicenseState } from './license.reducer';
import { licenseQuery } from './license.selectors';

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
});
