import { ApplicationSettingsFacade } from './application-settings.facade';
import { ApplicationSettingsState, ApplicationSettingsPartialState } from './application-settings.reducer';
import { TestBed } from '@angular/core/testing';
import { provideMockStore, MockStore } from '@ngrx/store/testing';
import { Store } from '@ngrx/store';
import { CompanySettings, RegionalSettings, EUSettings, UserData, DiscriminatorIndustry } from '@hcworkspace/data-models/estimate-models';
import { of, EMPTY } from 'rxjs';
import {
  LoadCompanySettings,
  BuildCompanySettings,
  LoadUserAppSettings,
  SaveUserAppSettings
} from './application-settings.actions';
import { applicationSettingsQuery } from './application-settings.selector';

describe('ApplicationSettings Facade', () => {
  const initialState: ApplicationSettingsState = {
    companySettings: <CompanySettings>{ region: null },
    isCompanySettingsPending: false,
    userAppDataLoaded: false,
    userAppSettings: <UserData>{ value: null }
  };

  const settings: CompanySettings = <any>{
    region: 'US',
    industry: 'Mechanical',
    tenant: 'accountID',
    isEditMode: false,
    regionSettings: <EUSettings>{
      luckinsIdentifier: '1234',
      contractManagementEnabled: true
    }
  };

  let store: MockStore<ApplicationSettingsPartialState>;
  let facade: ApplicationSettingsFacade;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [],
      providers: [
        ApplicationSettingsFacade,
        provideMockStore({
          initialState
        })
      ]
    });

    store = TestBed.inject(Store) as MockStore<ApplicationSettingsPartialState>;
  });

  it('companySettings$ should return the company settings provided by selector from store', () => {
    spyOn(store, 'select').and.callFake(selector => {
      if (selector === applicationSettingsQuery.getCompanySettings) {
        return of(settings);
      }
      return EMPTY;
    });

    facade = new ApplicationSettingsFacade(store);

    const emits = [];
    facade.companySettings$.subscribe(companySettings => {
      emits.push(companySettings);
    });

    expect(emits[0]).not.toBeNull();
    expect(emits[0].region).toEqual(settings.region);
    expect(emits[0].regionSettings).toEqual(settings.regionSettings);
    expect(emits[0].tenant).toEqual(settings.tenant);
  });

  it('regionSettings$ should return the region settings provided by selector from store', () => {
    const mockRegionSettings: RegionalSettings = {
      luckinsIdentifier: '1234',
      contractManagementEnabled: true
    };

    spyOn(store, 'select').and.callFake(selector => {
      if (selector === applicationSettingsQuery.getRegionSettings) {
        return of(mockRegionSettings);
      }
      return EMPTY;
    });

    facade = new ApplicationSettingsFacade(store);

    expect(facade.regionSettings$).toBeDefined();

    const emits = [];
    facade.regionSettings$.subscribe(regionSettings => {
      emits.push(regionSettings);
    });

    expect(emits[0]).not.toBeNull();
    expect(emits[0]).toEqual(mockRegionSettings);
  });

  it('isCompanySettingsPending$ should return the pending value of the settings, provided by selector from store', () => {
    const isWaitingForSettings = false;
    spyOn(store, 'select').and.callFake(selector => {
      if (selector === applicationSettingsQuery.getCompanySettingsPending) {
        return of(isWaitingForSettings);
      }
      return EMPTY;
    });

    facade = new ApplicationSettingsFacade(store);

    const emits = [];
    facade.isCompanySettingsPending$.subscribe(flag => {
      emits.push(flag);
    });

    expect(emits[0]).toEqual(isWaitingForSettings);
  });

  it('buildCompanySettingsByRegion() should dispatch a BuildCompanySettings action', () => {
    const dispatchSpy = spyOn(store, 'dispatch').and.callThrough();

    facade = new ApplicationSettingsFacade(store);
    facade.buildCompanySettingsByRegion(<any>{});

    const action = dispatchSpy.calls.first().args[0];
    expect(action).toEqual(jasmine.any(BuildCompanySettings));
  });

  it('loadCompanySettings() should dispatch a LoadCompanySettings action', () => {
    const dispatchSpy = spyOn(store, 'dispatch').and.callThrough();

    facade = new ApplicationSettingsFacade(store);
    facade.loadCompanySettings();

    const action = dispatchSpy.calls.first().args[0];
    expect(action).toEqual(jasmine.any(LoadCompanySettings));
  });

  it('region$ should return the region provided by selector from store', () => {
    spyOn(store, 'select').and.callFake(selector => {
      if (selector === applicationSettingsQuery.getRegion) {
        return of(settings.region);
      }
      return EMPTY;
    });

    facade = new ApplicationSettingsFacade(store);

    const emits = [];
    facade.region$.subscribe(region => {
      emits.push(region);
    });

    expect(emits[0]).not.toBeNull();
    expect(emits[0]).toEqual(settings.region);
  });

  it('loadUserAppSettings should dispatch a LoadUserAppSettings action', () => {
    const dispatchSpy = spyOn(store, 'dispatch').and.callThrough();

    facade = new ApplicationSettingsFacade(store);
    facade.loadUserAppSettings();

    const action = dispatchSpy.calls.first().args[0];
    expect(action).toEqual(jasmine.any(LoadUserAppSettings));
  });

  it('saveUserAppSettings should dispatch a SaveUserAppSettings action', () => {
    const dispatchSpy = spyOn(store, 'dispatch').and.callThrough();

    facade = new ApplicationSettingsFacade(store);
    facade.saveUserAppSettings(<any>{});

    const action = dispatchSpy.calls.first().args[0];
    expect(action).toEqual(jasmine.any(SaveUserAppSettings));
  });

  it('isValidRegion$ should return true if the region is not null or undefined', () => {
    spyOn(store, 'select').and.callFake(selector => {
      if (selector === applicationSettingsQuery.getRegion) {
        return of(settings.region);
      }
      if (selector === applicationSettingsQuery.getIsValidRegion) {
        return of(true);
      }
      return EMPTY;
    });

    facade = new ApplicationSettingsFacade(store);

    const emits = [];
    facade.isValidRegion$.subscribe(result => {
      emits.push(result);
    });

    expect(emits[0]).not.toBeNull();
    expect(emits[0]).toEqual(true);
  });

  it('isValidRegion$ should return false if the region is null or undefined', () => {
    spyOn(store, 'select').and.callFake(selector => {
      if (selector === applicationSettingsQuery.getRegion) {
        return of(undefined);
      }
      if (selector === applicationSettingsQuery.getIsValidRegion) {
        return of(false);
      }
      return EMPTY;
    });

    facade = new ApplicationSettingsFacade(store);

    const emits = [];
    facade.isValidRegion$.subscribe(result => {
      emits.push(result);
    });

    expect(emits[0]).not.toBeNull();
    expect(emits[0]).toEqual(false);
  });

  it('industry$ should return the industry provided by selector from store', () => {
    spyOn(store, 'select').and.callFake(selector => {
      if (selector === applicationSettingsQuery.getIndustry) {
        return of(settings.industry);
      }
      return EMPTY;
    });

    facade = new ApplicationSettingsFacade(store);

    const emits = [];
    facade.industry$.subscribe(industry => {
      emits.push(industry);
    });

    expect(emits[0]).not.toBeNull();
    expect(emits[0]).toEqual(settings.industry);
  });
});
