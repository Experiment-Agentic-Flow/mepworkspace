import { ApplicationSettingsFacade } from './application-settings.facade';
import { ApplicationSettingsState, ApplicationSettingsPartialState } from './application-settings.reducer';
import { TestBed } from '@angular/core/testing';
import { provideMockStore, MockStore } from '@ngrx/store/testing';
import { Store } from '@ngrx/store';
import { CompanySettings, RegionalSettings, EUSettings, UserData } from '@hcworkspace/data-models/estimate-models';
import { of, EMPTY } from 'rxjs';
import {
  LoadCompanySettings,
  BuildCompanySettings,
  ClearCompanySettings,
  LoadUserAppSettings,
  SaveUserAppSettings,
  AddCompanySettings
} from './application-settings.actions';
import { applicationSettingsQuery } from './application-settings.selector';

describe('ApplicationSettings Facade', () => {
  const initialState: ApplicationSettingsState = {
    companySettings: <CompanySettings>{ region: null },
    isCompanySettingsPending: false,
    selectedCustomerId: null,
    userAppDataLoaded: false,
    userAppSettings: <UserData>{ value: null }
  };

  const settings: CompanySettings = {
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

    store = TestBed.get(Store) as MockStore<ApplicationSettingsPartialState>;
  });

  it('companySettings$ should return the company settings provided by selector from store', () => {
    spyOn(store, 'select').and.callFake(selector => {
      if (selector === applicationSettingsQuery.getCompanySettings) {
        return of(settings);
      }
      return EMPTY;
    });

    facade = new ApplicationSettingsFacade(store);

    expect(facade.companySettings$).toBeDefined;
    expect(facade.companySettings$).toBeObservable;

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
    const isWaitingForSettings: boolean = false;
    spyOn(store, 'select').and.callFake(selector => {
      if (selector === applicationSettingsQuery.getCompanySettingsPending) {
        return of(isWaitingForSettings);
      }
      return EMPTY;
    });

    facade = new ApplicationSettingsFacade(store);

    expect(facade.isCompanySettingsPending$).toBeDefined;
    expect(facade.isCompanySettingsPending$).toBeObservable;

    const emits = [];
    facade.isCompanySettingsPending$.subscribe(flag => {
      emits.push(flag);
    });

    expect(emits[0]).toEqual(isWaitingForSettings);
  });

  it('addCompanySettings() should dispatch a BuildCompanySettings action', () => {
    const dispatchSpy = spyOn(store, 'dispatch').and.callThrough();

    facade = new ApplicationSettingsFacade(store);
    facade.addCompanySettings(<any>{});

    const action = dispatchSpy.calls.first().args[0];
    expect(action).toEqual(jasmine.any(BuildCompanySettings));
  });

  it('saveCompanySettings() should dispatch a the Add action', () => {
    const dispatchSpy = spyOn(store, 'dispatch').and.callThrough();

    facade = new ApplicationSettingsFacade(store);
    facade.saveCompanySettings(<any>{});

    const action = dispatchSpy.calls.first().args[0];
    expect(action).toEqual(jasmine.any(AddCompanySettings));
  });

  it('loadCompanySettings() should dispatch a AddCompanySettings action', () => {
    const dispatchSpy = spyOn(store, 'dispatch').and.callThrough();
    spyOn(store, 'select').and.callFake(selector => {
      if (selector === applicationSettingsQuery.getCompanySettings) {
        return of(<any>{ region: null });
      }
      return EMPTY;
    });

    facade = new ApplicationSettingsFacade(store);
    facade.loadCompanySettings(<any>{});

    const action = dispatchSpy.calls.first().args[0];
    expect(action).toEqual(jasmine.any(LoadCompanySettings));
  });

  it('loadCompanySettings() should not dispatch a LoadCompanySettings action when region is defined', () => {
    const dispatchSpy = spyOn(store, 'dispatch').and.callThrough();
    spyOn(store, 'select').and.callFake(selector => {
      if (selector === applicationSettingsQuery.getCompanySettings) {
        return of(<any>{ region: settings.region });
      }
      return EMPTY;
    });

    facade = new ApplicationSettingsFacade(store);
    facade.loadCompanySettings(<any>{});

    expect(dispatchSpy).not.toHaveBeenCalled();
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

  it('clearCompanySettings() should dispatch a ClearCompanySettings action', () => {
    const dispatchSpy = spyOn(store, 'dispatch').and.callThrough();

    facade = new ApplicationSettingsFacade(store);
    facade.clearCompanySettings('accountId');

    const action = dispatchSpy.calls.first().args[0];
    expect(action).toEqual(jasmine.any(ClearCompanySettings));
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
});
