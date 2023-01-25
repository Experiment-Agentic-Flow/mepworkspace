import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { TestBed } from '@angular/core/testing';
import { EMPTY, of } from 'rxjs';
import { Store } from '@ngrx/store';
import { ApplicationSettingsFacade } from './application-settings.facade';
import * as ApplicationSettingsActions from './application-settings.actions';
import { ApplicationSettingsPartialState, ApplicationSettingsState } from './application-settings.reducer';
import { ApplicationSettings } from '@hcworkspace/shared/application-settings/model';
import { DiscriminatorIndustry, RegionalSettings, USSettings } from '@hcworkspace/data-models/estimate-models';
import { applicationSettingsQuery } from './application-settings.selectors';

describe('ApplicationSettingsFacade', () => {
  const initialState: ApplicationSettingsState = {
    applicationSettings: <ApplicationSettings>{ region: null },
    isApplicationSettingsPending: false,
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
    let facade: ApplicationSettingsFacade;

    spyOn(store, 'select').and.callFake((selector) => {
      if (selector === applicationSettingsQuery.getApplicationSettings) {
        return of(settings);
      }
      return EMPTY;
    });

    facade = new ApplicationSettingsFacade(store);

    const emits = [];
    facade.applicationSettings$.subscribe((applicationSettings) => {
      emits.push(applicationSettings);
    });

    expect(emits[0]).not.toBeNull();
    expect(emits[0].region).toEqual(settings.region);
    expect(emits[0].regionSettings).toEqual(settings.regionSettings);
    expect(emits[0].tenant).toEqual(settings.tenant);
  });

  it('regionSettings$ should return the region settings provided by selector from store', () => {
    const mockRegionSettings: RegionalSettings = {};
    const store: MockStore<ApplicationSettingsPartialState> = TestBed.inject(
      Store
    ) as MockStore<ApplicationSettingsPartialState>;
    let facade: ApplicationSettingsFacade;

    spyOn(store, 'select').and.callFake((selector) => {
      if (selector === applicationSettingsQuery.getRegionSettings) {
        return of(mockRegionSettings);
      }
      return EMPTY;
    });

    facade = new ApplicationSettingsFacade(store);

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
    let facade: ApplicationSettingsFacade;

    spyOn(store, 'select').and.callFake((selector) => {
      if (selector === applicationSettingsQuery.getApplicationSettingsPending) {
        return of(isWaitingForSettings);
      }
      return EMPTY;
    });

    facade = new ApplicationSettingsFacade(store);

    const emits = [];
    facade.isApplicationSettingsPending$.subscribe((flag) => {
      emits.push(flag);
    });

    expect(emits[0]).toEqual(isWaitingForSettings);
  });

  it('buildApplicationSettingsByRegion() should dispatch a buildApplicationSettings action', () => {
    const facade = TestBed.inject(ApplicationSettingsFacade);
    const store = TestBed.inject(Store);

    spyOn(store, 'dispatch');
    const applicationSettings: ApplicationSettings = <any>{
      region: 'UK',
      industry: DiscriminatorIndustry.Mechanical,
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
    spyOn(store, 'dispatch');

    facade.loadApplicationSettings();
    expect(store.dispatch).toHaveBeenCalledWith(ApplicationSettingsActions.loadApplicationSettings());
  });

  it('region$ should return the region provided by selector from store', () => {
    const store: MockStore<ApplicationSettingsPartialState> = TestBed.inject(
      Store
    ) as MockStore<ApplicationSettingsPartialState>;
    let facade: ApplicationSettingsFacade;

    spyOn(store, 'select').and.callFake((selector) => {
      if (selector === applicationSettingsQuery.getRegion) {
        return of(settings.region);
      }
      return EMPTY;
    });

    facade = new ApplicationSettingsFacade(store);

    const emits = [];
    facade.region$.subscribe((region) => {
      emits.push(region);
    });

    expect(emits[0]).not.toBeNull();
    expect(emits[0]).toEqual(settings.region);
  });

  it('isValidRegion$ should return true if the region is not null or undefined', () => {
    const store: MockStore<ApplicationSettingsPartialState> = TestBed.inject(
      Store
    ) as MockStore<ApplicationSettingsPartialState>;
    let facade: ApplicationSettingsFacade;

    spyOn(store, 'select').and.callFake((selector) => {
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
    let facade: ApplicationSettingsFacade;

    spyOn(store, 'select').and.callFake((selector) => {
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
    facade.isValidRegion$.subscribe((result) => {
      emits.push(result);
    });

    expect(emits[0]).not.toBeNull();
    expect(emits[0]).toEqual(false);
  });

  it('industry$ should return the industry provided by selector from store', () => {
    const store: MockStore<ApplicationSettingsPartialState> = TestBed.inject(
      Store
    ) as MockStore<ApplicationSettingsPartialState>;
    let facade: ApplicationSettingsFacade;

    spyOn(store, 'select').and.callFake((selector) => {
      if (selector === applicationSettingsQuery.getIndustry) {
        return of(settings.industry);
      }
      return EMPTY;
    });

    facade = new ApplicationSettingsFacade(store);

    const emits = [];
    facade.industry$.subscribe((industry) => {
      emits.push(industry);
    });

    expect(emits[0]).not.toBeNull();
    expect(emits[0]).toEqual(settings.industry);
  });

  it('setDefaultMeasurementUnits() should dispatch a setDefaultMeasurementUnits action', () => {
    const store: MockStore<ApplicationSettingsPartialState> = TestBed.inject(
      Store
    ) as MockStore<ApplicationSettingsPartialState>;
    const dispatchSpy = spyOn(store, 'dispatch').and.callThrough();

    let facade = new ApplicationSettingsFacade(store);
    facade.setDefaultMeasurementUnits(<any>{});

    expect(store.dispatch).toHaveBeenCalledWith(
      ApplicationSettingsActions.setDefaultMeasurementUnits({ measurementUnits: <any>{} })
    );
  });

  it('selectedIndustries$ should return the list of industries provided by selector from store', () => {
    const store: MockStore<ApplicationSettingsPartialState> = TestBed.inject(
      Store
    ) as MockStore<ApplicationSettingsPartialState>;
    let facade: ApplicationSettingsFacade;

    spyOn(store, 'select').and.callFake((selector) => {
      if (selector === applicationSettingsQuery.getSelectedIndustries) {
        return of([settings.industry]);
      }
      return EMPTY;
    });

    facade = new ApplicationSettingsFacade(store);

    const emits = [];
    facade.selectedIndustries$.subscribe(([industry]) => {
      emits.push([industry]);
    });

    expect(emits[0]).not.toBeNull();
    expect(emits[0]).toEqual([settings.industry]);
  });
});
