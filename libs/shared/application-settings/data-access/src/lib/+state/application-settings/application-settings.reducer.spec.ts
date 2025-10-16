import { RegionalSettings, USSettings } from '@hcworkspace/data-models/estimate-models';
import { ApplicationSettings, CompanyDetails } from '@hcworkspace/shared/application-settings/model';
import * as ApplicationSettingsActions from './application-settings.actions';
import { ApplicationSettingsState, reducer } from './application-settings.reducer';

describe('ApplicationSettings Reducer', () => {
  let initialState: ApplicationSettingsState;

  beforeEach(() => {
    initialState = {
      applicationSettings: <ApplicationSettings>{ region: null },
      isApplicationSettingsPending: false,
      error: null,
    };
  });
  describe('valid ApplicationSettings actions', () => {
    it('should return the previous state', () => {
      const action = {} as any;
      const state = Object.freeze({ ...initialState });

      const newState = reducer(state, action);

      expect(newState).toBe(state);
    });

    it(`should return the applicationSettings, set isApplicationSettingsPending to false on loadApplicationSettingsSuccess`, () => {
      const uSSettings: USSettings = {};
      const settings: ApplicationSettings = {
        region: 'UK',
        regionSettings: uSSettings,
        tenant: '123',
      } as ApplicationSettings;
      const action = ApplicationSettingsActions.loadApplicationSettingsSuccess({ applicationSettings: settings });
      initialState.isApplicationSettingsPending = true;
      const state = Object.freeze({ ...initialState });

      const newState: ApplicationSettingsState = reducer(state, action);

      expect(newState.applicationSettings).not.toBeNull();
      expect(newState.applicationSettings.region).toEqual(settings.region);
      expect(newState.applicationSettings.regionSettings).toEqual(settings.regionSettings);
      expect(newState.applicationSettings.tenant).toEqual(settings.tenant);
      expect(newState.isApplicationSettingsPending).toEqual(false);
    });

    it(`should return the applicationSettings, set isApplicationSettingsPending to false on loadApplicationSettingsSuccess`, () => {
      const uSSettings: USSettings = {};
      const settings: ApplicationSettings = {
        region: 'UK',
        regionSettings: uSSettings,
        tenant: '123',
      } as ApplicationSettings;
      const action = ApplicationSettingsActions.loadApplicationSettingsSuccess({ applicationSettings: settings });
      initialState.isApplicationSettingsPending = true;
      const state = Object.freeze({ ...initialState });

      const newState: ApplicationSettingsState = reducer(state, action);

      expect(newState.applicationSettings).not.toBeNull();
      expect(newState.applicationSettings.region).toEqual(settings.region);
      expect(newState.applicationSettings.regionSettings).toEqual(settings.regionSettings);
      expect(newState.applicationSettings.tenant).toEqual(settings.tenant);
      expect(newState.isApplicationSettingsPending).toEqual(false);
    });

    it(`should return the applicationSettings and set isApplicationSettingsPending to false on loadApplicationSettingsSuccess`, () => {
      const uSSettings: USSettings = {};
      const settings: ApplicationSettings = {
        region: 'UK',
        regionSettings: uSSettings,
        tenant: '123',
      } as ApplicationSettings;
      const action = ApplicationSettingsActions.loadApplicationSettingsSuccess({ applicationSettings: settings });
      initialState.isApplicationSettingsPending = true;
      const state = Object.freeze({ ...initialState });

      const newState: ApplicationSettingsState = reducer(state, action);

      expect(newState.applicationSettings).not.toBeNull();
      expect(newState.applicationSettings.region).toEqual(settings.region);
      expect(newState.applicationSettings.regionSettings).toEqual(settings.regionSettings);
      expect(newState.applicationSettings.tenant).toEqual(settings.tenant);
      expect(newState.isApplicationSettingsPending).toEqual(false);
    });

    it('should set isApplicationSettingsPending to true on loadApplicationSettings', () => {
      const action = ApplicationSettingsActions.loadApplicationSettings();
      const state = Object.freeze({ ...initialState });

      const newState: ApplicationSettingsState = reducer(state, action);

      //state values should be the same, only isApplicationSettingsPending should change to true
      expect(newState.isApplicationSettingsPending).toEqual(true);
      expect(newState.applicationSettings).not.toBeNull();
      expect(newState.applicationSettings.region).toEqual(state.applicationSettings.region);
      expect(newState.applicationSettings.tenant).toEqual(state.applicationSettings.tenant);
      expect(newState.applicationSettings.regionSettings).toEqual(state.applicationSettings.regionSettings);
    });

    it('should set isApplicationSettingsPending to true on SaveCompanySettings', () => {
      const settings: ApplicationSettings = {
        region: 'UK',
        regionSettings: {},
        tenant: '123',
      } as ApplicationSettings;
      const action = ApplicationSettingsActions.saveApplicationSettings({ applicationSettings: settings });
      const state = Object.freeze({ ...initialState });

      const newState: ApplicationSettingsState = reducer(state, action);

      //state values should be the same, only isApplicationSettingsPending should change to true
      expect(newState.isApplicationSettingsPending).toEqual(true);
    });

    it('should set isApplicationSettingsPending to false on applicationSettingsFailure', () => {
      const action = ApplicationSettingsActions.applicationSettingsFailure(<any>{});
      initialState.applicationSettings = { region: 'UK' } as ApplicationSettings;
      initialState.isApplicationSettingsPending = true;
      const state = Object.freeze({ ...initialState });

      const newState: ApplicationSettingsState = reducer(state, action);

      expect(newState.isApplicationSettingsPending).toEqual(false);
    });

    it('should set isApplicationSettingsPending to false on loadApplicationSettingsFailure', () => {
      const action = ApplicationSettingsActions.loadApplicationSettingsFailure(<any>{});
      initialState.applicationSettings = { region: 'UK' } as ApplicationSettings;
      initialState.isApplicationSettingsPending = true;
      const state = Object.freeze({ ...initialState });

      const newState: ApplicationSettingsState = reducer(state, action);

      expect(newState.isApplicationSettingsPending).toEqual(false);
    });

    it('should reset applicationSettings object when a clearApplicationSettings action is dispatched', () => {
      const action = ApplicationSettingsActions.clearApplicationSettings();
      initialState.applicationSettings = { tenant: '2000' } as ApplicationSettings;
      initialState.isApplicationSettingsPending = true;
      const state = Object.freeze({ ...initialState });

      const newState: ApplicationSettingsState = reducer(state, action);

      expect(newState.isApplicationSettingsPending).toBeFalsy();
      expect(newState.applicationSettings).toEqual({ region: null } as ApplicationSettings);
    });

    it(`should return the applicationSettings and set isApplicationSettingsPending to false on saveApplicationSettingsSuccess`, () => {
      const settings: ApplicationSettings = {
        region: 'US',
        regionSettings: {} as RegionalSettings,
        tenant: '123',
      } as ApplicationSettings;
      const action = ApplicationSettingsActions.saveApplicationSettingsSuccess({ applicationSettings: settings });
      initialState.isApplicationSettingsPending = true;
      const state = Object.freeze({ ...initialState });

      const newState: ApplicationSettingsState = reducer(state, action);

      expect(newState.applicationSettings).not.toBeNull();
      expect(newState.applicationSettings.region).toEqual(settings.region);
      expect(newState.applicationSettings.regionSettings).toEqual(settings.regionSettings);
      expect(newState.applicationSettings.tenant).toEqual(settings.tenant);
      expect(newState.isApplicationSettingsPending).toEqual(false);
    });

    it('should set isApplicationSettingsPending to true while building application settings for region', () => {
      const settings: ApplicationSettings = {
        region: 'US',
        regionSettings: {} as RegionalSettings,
        tenant: '123',
      } as ApplicationSettings;
      const action = ApplicationSettingsActions.buildApplicationSettings({ applicationSettings: settings });
      const state = Object.freeze({ ...initialState });

      const newState: ApplicationSettingsState = reducer(state, action);

      expect(newState.isApplicationSettingsPending).toBeTruthy();
    });

    it('should set isApplicationSettingsPending to false while select region', () => {
      const settings: ApplicationSettings = {} as ApplicationSettings;
      initialState.isApplicationSettingsPending = true;
      const state = Object.freeze({ ...initialState });
      const action = ApplicationSettingsActions.selectRegionForApplicationSettings({ applicationSettings: settings });

      const newState = reducer(state, action);

      expect(newState.isApplicationSettingsPending).toBeFalsy();
    });

    it('should set applicationSettings while select region', () => {
      const expectedApplicationSettings: ApplicationSettings = {
        region: 'UK',
      } as ApplicationSettings;

      const state = Object.freeze({ ...initialState });
      const action = ApplicationSettingsActions.selectRegionForApplicationSettings({
        applicationSettings: expectedApplicationSettings,
      });

      const newState = reducer(state, action);

      expect(newState.applicationSettings).toEqual(expectedApplicationSettings);
    });

    it('should set isApplicationSettingsPending to false on updateApplicationSettingsLoading', () => {
      const action = ApplicationSettingsActions.updateApplicationSettingsLoading({
        isApplicationSettingsPending: false,
      });
      initialState.isApplicationSettingsPending = true;
      const state = Object.freeze({ ...initialState });

      const newState: ApplicationSettingsState = reducer(state, action);
      expect(newState.isApplicationSettingsPending).toEqual(false);
    });
  });
  it('should set error to null on loadCompanyDetails', () => {
    const action = ApplicationSettingsActions.loadCompanyDetails({ customerId: 'customerId123' });
    const state = Object.freeze({ ...initialState });

    const newState: ApplicationSettingsState = reducer(state, action);

    expect(newState.error).toEqual(null);
  });

  it('should set companyDetails on loadCompanyDetailsSuccess', () => {
    const companyDetails: CompanyDetails = {
      name: 'Test Company',
      address: '123 Test Street',
    } as CompanyDetails;
    const action = ApplicationSettingsActions.loadCompanyDetailsSuccess({ companyDetails });
    initialState.isApplicationSettingsPending = true;
    const state = Object.freeze({ ...initialState });

    const newState: ApplicationSettingsState = reducer(state, action);

    expect(newState.companyDetails).toEqual(companyDetails);
  });

  it('should set error on loadCompanyDetailsFailure', () => {
    const error = { message: 'Failed to load company details' };
    const action = ApplicationSettingsActions.loadCompanyDetailsFailure({ error });
    initialState.isApplicationSettingsPending = true;
    const state = Object.freeze({ ...initialState });

    const newState: ApplicationSettingsState = reducer(state, action);

    expect(newState.error).toEqual(error);
  });

  it('should set error to null on saveCompanyDetails', () => {
    const companyDetails: CompanyDetails = {
      name: 'Test Company',
      address: '123 Test Street',
    } as CompanyDetails;
    const action = ApplicationSettingsActions.saveCompanyDetails({ companyDetails });
    const state = Object.freeze({ ...initialState });

    const newState: ApplicationSettingsState = reducer(state, action);
    expect(newState.error).toBeNull();
  });

  it('should set companyDetails on saveCompanyDetailsSuccess', () => {
    const companyDetails: CompanyDetails = {
      name: 'Test Company',
      address: '123 Test Street',
    } as CompanyDetails;
    const action = ApplicationSettingsActions.saveCompanyDetailsSuccess({ companyDetails });
    initialState.isApplicationSettingsPending = true;
    const state = Object.freeze({ ...initialState });

    const newState: ApplicationSettingsState = reducer(state, action);

    expect(newState.companyDetails).toEqual(companyDetails);

  });

  it('should set error on saveCompanyDetailsFailure', () => {
    const error = { message: 'Failed to save company details' };
    const action = ApplicationSettingsActions.saveCompanyDetailsFailure({ error });
    initialState.isApplicationSettingsPending = true;
    const state = Object.freeze({ ...initialState });

    const newState: ApplicationSettingsState = reducer(state, action);

    expect(newState.error).toEqual(error);
  });
});
