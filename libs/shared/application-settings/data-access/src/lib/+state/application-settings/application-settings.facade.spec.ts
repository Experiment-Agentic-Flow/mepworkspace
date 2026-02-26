import { TestBed } from '@angular/core/testing';
import { Industry } from '@hcworkspace/shared/estimating/industries/model';
import { RegionalSettings, USSettings } from '@hcworkspace/data-models/estimate-models';
import { ApplicationSettings, CompanyDetails } from '@hcworkspace/shared/application-settings/model';
import { Store } from '@ngrx/store';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { EMPTY, of } from 'rxjs';
import * as ApplicationSettingsActions from './application-settings.actions';
import { ApplicationSettingsFacade } from './application-settings.facade';
import { ApplicationSettingsPartialState, ApplicationSettingsState } from './application-settings.reducer';
import { applicationSettingsQuery } from './application-settings.selectors';
import { signal } from '@angular/core';

describe('ApplicationSettingsFacade', () => {
  const initialState: ApplicationSettingsState = {
    applicationSettings: <ApplicationSettings>{ region: null },
    isApplicationSettingsPending: false,
    error: null,
    companyDetails: <CompanyDetails>{},
    isCompanyDetailsLoaded: false,
  };

  const settings: ApplicationSettings = <any>{
    region: 'US',
    industry: 'Mechanical',
    tenant: 'accountID',
    isEditMode: false,
    regionSettings: <USSettings>{},
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [],
      providers: [
        ApplicationSettingsFacade,
        provideMockStore({
          initialState,
        }),
      ],
    });
  });

  it('applicationSettings$ should return the application settings provided by selector from store', () => {
    const store: MockStore<ApplicationSettingsPartialState> = TestBed.inject(
      Store
    ) as MockStore<ApplicationSettingsPartialState>;

    jest.spyOn(store, 'select').mockImplementation((selector) => {
      if (selector === applicationSettingsQuery.getApplicationSettings) {
        return of(settings);
      }
      return EMPTY;
    });

    const facade = TestBed.inject(ApplicationSettingsFacade);

    const emits = [];
    facade.applicationSettings$.subscribe((applicationSettings) => {
      emits.push(applicationSettings);
    });

    expect(emits[0]).not.toBeNull();
    expect(emits[0].region).toEqual(settings.region);
    expect(emits[0].regionSettings).toEqual(settings.regionSettings);
    expect(emits[0].tenant).toEqual(settings.tenant);
  });

  it('applicationSettings should return the application settings provided by selector from store', () => {
    const store: MockStore<ApplicationSettingsPartialState> = TestBed.inject(
      Store
    ) as MockStore<ApplicationSettingsPartialState>;

    jest.spyOn(store, 'selectSignal').mockImplementation((selector) => {
      if (selector === applicationSettingsQuery.getApplicationSettings) {
        return signal(settings);
      }
    });

    const facade = TestBed.inject(ApplicationSettingsFacade);

    const result = facade.applicationSettings();

    expect(result).not.toBeNull();
    expect(result.region).toEqual(settings.region);
    expect(result.regionSettings).toEqual(settings.regionSettings);
    expect(result.tenant).toEqual(settings.tenant);
  });

  it('regionSettings$ should return the region settings provided by selector from store', () => {
    const mockRegionSettings: RegionalSettings = {};
    const store: MockStore<ApplicationSettingsPartialState> = TestBed.inject(
      Store
    ) as MockStore<ApplicationSettingsPartialState>;

    jest.spyOn(store, 'select').mockImplementation((selector) => {
      if (selector === applicationSettingsQuery.getRegionSettings) {
        return of(mockRegionSettings);
      }
      return EMPTY;
    });

    const facade = TestBed.inject(ApplicationSettingsFacade);

    expect(facade.regionSettings$).toBeDefined();

    const emits = [];
    facade.regionSettings$.subscribe((regionSettings) => {
      emits.push(regionSettings);
    });

    expect(emits[0]).not.toBeNull();
    expect(emits[0]).toEqual(mockRegionSettings);
  });

  it('isApplicationSettingsPending$ should return the pending value of the settings, provided by selector from store', () => {
    const isWaitingForSettings = false;
    const store: MockStore<ApplicationSettingsPartialState> = TestBed.inject(
      Store
    ) as MockStore<ApplicationSettingsPartialState>;

    jest.spyOn(store, 'select').mockImplementation((selector) => {
      if (selector === applicationSettingsQuery.getApplicationSettingsPending) {
        return of(isWaitingForSettings);
      }
      return EMPTY;
    });

    const facade = TestBed.inject(ApplicationSettingsFacade);

    const emits = [];
    facade.isApplicationSettingsPending$.subscribe((flag) => {
      emits.push(flag);
    });

    expect(emits[0]).toEqual(isWaitingForSettings);
  });

  it('buildApplicationSettingsByRegion() should dispatch a buildApplicationSettings action', () => {
    const facade = TestBed.inject(ApplicationSettingsFacade);
    const store = TestBed.inject(Store);

    jest.spyOn(store, 'dispatch');
    const applicationSettings: ApplicationSettings = <any>{
      region: 'UK',
      industry: Industry.Mechanical,
      tenant: '9999',
      regionSettings: <USSettings>{},
      isEditMode: false,
    };
    facade.buildApplicationSettingsByRegion(applicationSettings);
    expect(store.dispatch).toHaveBeenCalledWith(
      ApplicationSettingsActions.buildApplicationSettings({ applicationSettings: applicationSettings })
    );
  });

  it('loadApplicationSettings() should dispatch a loadApplicationSettings action', () => {
    const facade = TestBed.inject(ApplicationSettingsFacade);
    const store = TestBed.inject(Store);
    jest.spyOn(store, 'dispatch');

    facade.loadApplicationSettings();
    expect(store.dispatch).toHaveBeenCalledWith(ApplicationSettingsActions.loadApplicationSettings());
  });

  it('region$ should return the region provided by selector from store', () => {
    const store: MockStore<ApplicationSettingsPartialState> = TestBed.inject(
      Store
    ) as MockStore<ApplicationSettingsPartialState>;

    jest.spyOn(store, 'select').mockImplementation((selector) => {
      if (selector === applicationSettingsQuery.getRegion) {
        return of(settings.region);
      }
      return EMPTY;
    });

    const facade = TestBed.inject(ApplicationSettingsFacade);

    const emits = [];
    facade.region$.subscribe((region) => {
      emits.push(region);
    });

    expect(emits[0]).not.toBeNull();
    expect(emits[0]).toEqual(settings.region);
    expect(facade.region()).toEqual(settings.region);
  });

  it('isValidRegion$ should return true if the region is not null or undefined', () => {
    const store: MockStore<ApplicationSettingsPartialState> = TestBed.inject(
      Store
    ) as MockStore<ApplicationSettingsPartialState>;

    jest.spyOn(store, 'select').mockImplementation((selector) => {
      if (selector === applicationSettingsQuery.getRegion) {
        return of(settings.region);
      }
      if (selector === applicationSettingsQuery.getIsValidRegion) {
        return of(true);
      }
      return EMPTY;
    });

    const facade = TestBed.inject(ApplicationSettingsFacade);

    const emits = [];
    facade.isValidRegion$.subscribe((result) => {
      emits.push(result);
    });

    expect(emits[0]).not.toBeNull();
    expect(emits[0]).toEqual(true);
  });

  it('isValidRegion$ should return false if the region is null or undefined', () => {
    const store: MockStore<ApplicationSettingsPartialState> = TestBed.inject(
      Store
    ) as MockStore<ApplicationSettingsPartialState>;

    jest.spyOn(store, 'select').mockImplementation((selector) => {
      if (selector === applicationSettingsQuery.getRegion) {
        return of(undefined);
      }
      if (selector === applicationSettingsQuery.getIsValidRegion) {
        return of(false);
      }
      return EMPTY;
    });

    const facade = TestBed.inject(ApplicationSettingsFacade);

    const emits = [];
    facade.isValidRegion$.subscribe((result) => {
      emits.push(result);
    });

    expect(emits[0]).not.toBeNull();
    expect(emits[0]).toEqual(false);
  });

  it('saveCompanyDetails() should dispatch a saveCompanyDetails action', () => {
    const facade = TestBed.inject(ApplicationSettingsFacade);
    const store = TestBed.inject(Store);
    jest.spyOn(store, 'dispatch');

    const companyDetails: CompanyDetails = {
      companyName: 'Test Company',
      addressLine1: '123 Test St',
      addressLine2: 'Suite 100',
      city: 'Test City',
      stateProvince: 'Test State',
      postalCode: '12345',
      country: 'Test Country',
      tenant: 'tenant123',
    };

    facade.saveCompanyDetails(companyDetails);
    expect(store.dispatch).toHaveBeenCalledWith(ApplicationSettingsActions.saveCompanyDetails({ companyDetails }));
  });

  it('companyDetails should return company details from the store', () => {
    const mockCompanyDetails: CompanyDetails = {
      companyName: 'Test Company',
      addressLine1: '123 Test St',
      addressLine2: 'Suite 100',
      city: 'Test City',
      stateProvince: 'Test State',
      postalCode: '12345',
      country: 'Test Country',
      tenant: 'tenant123',
    };

    const store: MockStore<ApplicationSettingsPartialState> = TestBed.inject(
      Store
    ) as MockStore<ApplicationSettingsPartialState>;

    jest.spyOn(store, 'selectSignal').mockImplementation((selector) => {
      if (selector === applicationSettingsQuery.getCompanyDetails) {
        return signal(mockCompanyDetails);
      }
      return signal(null);
    });

    const facade = TestBed.inject(ApplicationSettingsFacade);

    expect(facade.companyDetails()).toEqual(mockCompanyDetails);
  });

  it('loadCompanyDetails() should dispatch a loadCompanyDetails action', () => {
    const facade = TestBed.inject(ApplicationSettingsFacade);
    const store = TestBed.inject(Store);
    jest.spyOn(store, 'dispatch');

    facade.loadCompanyDetails('customerId123');
    expect(store.dispatch).toHaveBeenCalledWith(
      ApplicationSettingsActions.loadCompanyDetails({ customerId: 'customerId123' })
    );
  });

  it('companyDetailsError should return company details error from the store', () => {
    const mockError = { message: 'Failed to save company details', code: 400 };

    const store: MockStore<ApplicationSettingsPartialState> = TestBed.inject(
      Store
    ) as MockStore<ApplicationSettingsPartialState>;

    jest.spyOn(store, 'selectSignal').mockImplementation((selector) => {
      if (selector === applicationSettingsQuery.getCompanyDetailsError) {
        return signal(mockError);
      }
      return signal(null);
    });

    const facade = TestBed.inject(ApplicationSettingsFacade);

    expect(facade.companyDetailsError()).toEqual(mockError);
  });

  describe('isCompanyDetailsLoaded', () => {
    [true, false].forEach((loaded) => {
      it(`should return isCompanyDetailsLoaded as ${loaded} from the store`, () => {
        const store: MockStore<ApplicationSettingsPartialState> = TestBed.inject(
          Store
        ) as MockStore<ApplicationSettingsPartialState>;
        jest.spyOn(store, 'selectSignal').mockImplementation((selector) => {
          if (selector === applicationSettingsQuery.getIsCompanyDetailsLoaded) {
            return signal(loaded);
          }
        });
        const facade = TestBed.inject(ApplicationSettingsFacade);

        expect(facade.isCompanyDetailsLoaded()).toBe(loaded);
      });
    });
  });
});
