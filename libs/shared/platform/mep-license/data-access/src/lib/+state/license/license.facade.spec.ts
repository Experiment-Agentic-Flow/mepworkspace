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
      flagEMS4: false,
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
    jest.spyOn(store, 'select').mockImplementation((selector) => {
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

  it('licenseCheckedOut$ should return true if licenses are checked out', () => {
    jest.spyOn(store, 'select').mockImplementation((selector) => {
      if (selector === licenseQuery.licenseCheckedOut) {
        return of(true);
      }
      return EMPTY;
    });

    const facade = new LicenseFacade(store);
    expect(facade.licenseCheckedOut$).toBeDefined();

    const emits = [];
    facade.licenseCheckedOut$.subscribe((loadStatus) => {
      emits.push(loadStatus);
    });

    expect(emits).not.toBeNull();
    expect(emits.length).toEqual(1);
  });

  it('license$ should return the trimble license', () => {
    jest.spyOn(store, 'select').mockImplementation((selector) => {
      if (selector === licenseQuery.getLicense) {
        return of({ id: 'LIC_123', licenseType: LicenseType.EmsPooled });
      }
      return EMPTY;
    });

    const facade = new LicenseFacade(store);
    expect(facade.license$).toBeDefined();

    const emits = [];
    facade.license$.subscribe((license) => emits.push(license));

    expect(emits).not.toBeNull();
    expect(emits[0]).toEqual({ id: 'LIC_123', licenseType: LicenseType.EmsPooled });
  });

  describe('licenseAccountId$', () => {
    it('should select getLicenseAccountId', () => {
      jest.spyOn(store, 'select').mockImplementation((selector) => {
        if (selector === licenseQuery.getLicenseAccountId) {
          return of('customer-id');
        }
        return EMPTY;
      });

      const facade = new LicenseFacade(store);

      const emits = [];
      facade.licenseAccountId$.subscribe((license) => emits.push(license));

      expect(emits).not.toBeNull();
      expect(emits[0]).toEqual('customer-id');
    });
  });

  it('newCustomerSelection() should dispatch a newCustomerSelection action', () => {
    const facade = TestBed.inject(LicenseFacade);
    const store = TestBed.inject(Store);
    jest.spyOn(store, 'dispatch');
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
    jest.spyOn(store, 'dispatch');

    facade.sameCustomerSelection();
    expect(store.dispatch).toHaveBeenCalledWith(LicenseActions.sameCustomerSelection());
  });
});
