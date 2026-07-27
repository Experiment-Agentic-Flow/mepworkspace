import { TestBed } from '@angular/core/testing';
import { Store } from '@ngrx/store';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { EMPTY, of, throwError } from 'rxjs';

import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';
import { Customer, LicenseType, TrimbleLicense } from '@hcworkspace/shared/platform/mep-license/model';
import { Logger } from '@hcworkspace/shared/utilities/logger';

import * as LicenseActions from './license.actions';
import { LicenseFacade } from './license.facade';
import { LicensePartialState, LicenseState } from './license.reducer';
import { licenseQuery } from './license.selectors';
import { LicenseService } from '../../services/license.service';

describe('LicenseFacade', () => {
  let store: MockStore<LicensePartialState>;
  let licenseService: LicenseService;
  let featureFlagsApi: FeatureFlagsApi;
  let logger: Logger;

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
        {
          provide: LicenseService,
          useValue: {
            getCheckedOutLicensesByAccount: jest.fn(),
            getLicenseById: jest.fn(),
          },
        },
        {
          provide: FeatureFlagsApi,
          useValue: {
            isEmsV4$: of(true),
          },
        },
        {
          provide: Logger,
          useValue: {
            error: jest.fn(),
          },
        },
      ],
    });
    store = TestBed.inject(Store) as MockStore<LicensePartialState>;
    licenseService = TestBed.inject(LicenseService);
    featureFlagsApi = TestBed.inject(FeatureFlagsApi);
    logger = TestBed.inject(Logger);
  });

  it('loaded$ should return true if licenses are loaded', () => {
    jest.spyOn(store, 'select').mockImplementation((selector) => {
      if (selector === licenseQuery.getLicenseLoaded) {
        return of(true);
      }
      return EMPTY;
    });

    const facade = TestBed.inject(LicenseFacade);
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

    const facade = TestBed.inject(LicenseFacade);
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

    const facade = TestBed.inject(LicenseFacade);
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

      const facade = TestBed.inject(LicenseFacade);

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

  it('setLicense() should dispatch a loadLicenseSuccess action', () => {
    const facade = TestBed.inject(LicenseFacade);
    jest.spyOn(store, 'dispatch');
    const license = { id: 'lic-id' } as TrimbleLicense;

    facade.setLicense(license);

    expect(store.dispatch).toHaveBeenCalledWith(LicenseActions.loadLicenseSuccess({ license }));
  });

  it('should return the matching license when lookup succeeds', async () => {
    const facade = TestBed.inject(LicenseFacade);
    const license = { id: 'license-id' } as TrimbleLicense;
    jest.spyOn(licenseService, 'getLicenseById').mockReturnValue(of(license));

    const result = await facade.getLicenseById('license-id');

    expect(licenseService.getLicenseById).toHaveBeenCalledWith('license-id', true);
    expect(result).toBe(license);
  });

  it('should return null and log an error when lookup fails', async () => {
    const facade = TestBed.inject(LicenseFacade);
    const error = new Error('license lookup failed');
    jest.spyOn(licenseService, 'getLicenseById').mockReturnValue(throwError(() => error));

    const result = await facade.getLicenseById('license-id');

    expect(result).toBeNull();
    expect(logger.error).toHaveBeenCalledWith('Failed to get license by id license-id', error);
  });

  it('should use feature flag value for license lookup', async () => {
    featureFlagsApi.isEmsV4$ = of(false);
    const facade = TestBed.inject(LicenseFacade);
    jest.spyOn(licenseService, 'getLicenseById').mockReturnValue(of(null));

    await facade.getLicenseById('license-id');

    expect(licenseService.getLicenseById).toHaveBeenCalledWith('license-id', false);
  });
});
