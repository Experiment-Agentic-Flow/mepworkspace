import { TestBed } from '@angular/core/testing';
import { Store } from '@ngrx/store';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { EMPTY, of } from 'rxjs';

import { Customer, LicenseType } from '@hcworkspace/shared/platform/mep-license/model';

import * as LicenseActions from './license.actions';
import { LicenseFacade } from './license.facade';
import { LicensePartialState, LicenseState } from './license.reducer';
import { licenseQuery } from './license.selectors';
import { FeatureToggleData } from '@hcworkspace/shared/feature-flags/model';

describe('LicenseFacade', () => {
  let store: MockStore<LicensePartialState>;

  beforeEach(() => {
    const ERROR_MSG = 'No Error Available';
    const initialState: LicenseState = {
      loaded: true,
      error: ERROR_MSG,
      license: null,
      licenseId: '',
      flagsLoaded: false,
      flagsByGroupLoaded: false,
      featureFlagsData: null,
      flagEMS4: false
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
      if (selector === licenseQuery.getLicenseLoaded) {
        return of(true);
      }
      return EMPTY;
    });

    const facade = new LicenseFacade(store);
    expect(facade.loaded$).toBeDefined();

    const emits = [];
    facade.loaded$.subscribe((loadStatus) => {
      emits.push(loadStatus);
    });

    expect(emits).not.toBeNull();
    expect(emits.length).toEqual(1);
  });

  [true, false].forEach((value) => {
    it('isUkLicenseFlag$ should return TruEst_UKLicense FF value', () => {
      spyOn(store, 'select').and.callFake((selector) => {
        if (selector === licenseQuery.getFlagsData) {
          return of(<FeatureToggleData>{ TruEst_UKLicense: value });
        }
      });
      const facade: LicenseFacade = TestBed.inject(LicenseFacade);

      const emits = [];
      facade.isUkLicenseFlag$.subscribe((data) => emits.push(data));

      expect(emits).toEqual([value]);
    });
  });

  [true, false].forEach((value) => {
    it('featureTopazDiscovery$ should return TruEst_TopazDiscovery FF value', () => {
      spyOn(store, 'select').and.callFake((selector) => {
        if (selector === licenseQuery.getFlagsData) {
          return of(<FeatureToggleData>{ TruEst_TopazDiscovery: value });
        }
      });
      const facade: LicenseFacade = TestBed.inject(LicenseFacade);

      const emits = [];
      facade.featureTopazDiscovery$.subscribe((data) => emits.push(data));

      expect(emits).toEqual([value]);
    });
  });

  [true, false].forEach((value) => {
    it('featureTopazDiscoveryUK$ should return TruEst_TopazDiscoveryUK FF value', () => {
      spyOn(store, 'select').and.callFake((selector) => {
        if (selector === licenseQuery.getFlagsData) {
          return of(<FeatureToggleData>{ TruEst_TopazDiscoveryUK: value });
        }
      });
      const facade: LicenseFacade = TestBed.inject(LicenseFacade);

      const emits = [];
      facade.featureTopazDiscoveryUK$.subscribe((data) => emits.push(data));

      expect(emits).toEqual([value]);
    });
  });

  it('newCustomerSelection() should dispatch a newCustomerSelection action', () => {
    const facade = TestBed.inject(LicenseFacade);
    const store = TestBed.inject(Store);
    spyOn(store, 'dispatch');
    const customer: Customer = <any>{
      accountId: '123',
      accountName: 'foo',
      ebsAccountNumber: '',
      licenseType: LicenseType.EmsPooled,
    };
    facade.newCustomerSelection(customer);

    expect(store.dispatch).toHaveBeenCalledWith(LicenseActions.newCustomerSelection({ customer: customer }));
  });

  it('sameCustomerSelection() should dispatch a sameCustomerSelection action', () => {
    const facade = TestBed.inject(LicenseFacade);
    const store = TestBed.inject(Store);
    spyOn(store, 'dispatch');

    facade.sameCustomerSelection();
    expect(store.dispatch).toHaveBeenCalledWith(LicenseActions.sameCustomerSelection());
  });

  [true, false].forEach((value) => {
    it('isEmsV4$ should return flagEMS4 FF value', () => {
      spyOn(store, 'select').and.callFake((selector) => {
        if (selector === licenseQuery.getEmsV4Flag) {
          return of(value);
        }
        return EMPTY;
      });
      const facade: LicenseFacade = TestBed.inject(LicenseFacade);

      const emits = [];
      facade.isEmsV4$.subscribe((data) => emits.push(data));

      expect(emits).toEqual([value]);
    });
  });
});
