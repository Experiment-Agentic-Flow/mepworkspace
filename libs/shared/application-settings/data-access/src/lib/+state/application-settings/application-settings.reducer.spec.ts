import { USSettings } from '@hcworkspace/data-models/estimate-models';
import { ApplicationSettings, DiscriminatorIndustry } from '@hcworkspace/shared/application-settings/model';
import * as ApplicationSettingsActions from './application-settings.actions';
import { ApplicationSettingsState, initialState, reducer } from './application-settings.reducer';

describe('ApplicationSettings Reducer', () => {
  describe('valid ApplicationSettings actions', () => {
    it('should return the previous state', () => {
      const action = {} as any;

      const result = reducer(initialState, action);

      expect(result).toBe(initialState);
    });

    it(`should return the applicationSettings, set isApplicationSettingsPending to false and selectedIndustries to undefined on loadApplicationSettingsSuccess`, () => {
      const uSSettings: USSettings = {};
      const settings: ApplicationSettings = {
        region: 'UK',
        regionSettings: uSSettings,
        tenant: '123',
        industry: 'Electrical',
      } as ApplicationSettings;
      const action = ApplicationSettingsActions.loadApplicationSettingsSuccess({ applicationSettings: settings });
      const initialState = {
        applicationSettings: { region: null } as ApplicationSettings,
        isApplicationSettingsPending: true,
      } as ApplicationSettingsState;

      const result: ApplicationSettingsState = reducer(initialState, action);

      expect(result.applicationSettings).not.toBeNull();
      expect(result.applicationSettings.region).toEqual(settings.region);
      expect(result.applicationSettings.regionSettings).toEqual(settings.regionSettings);
      expect(result.applicationSettings.tenant).toEqual(settings.tenant);
      expect(result.applicationSettings.selectedIndustries).toEqual(undefined);
      expect(result.isApplicationSettingsPending).toEqual(false);
    });

    it(`should return the applicationSettings, set isApplicationSettingsPending to false and selectedIndustries to [] on loadApplicationSettingsSuccess`, () => {
      const uSSettings: USSettings = {};
      const settings: ApplicationSettings = {
        region: 'UK',
        regionSettings: uSSettings,
        tenant: '123',
        industry: 'Electrical',
        selectedIndustries: [],
      } as ApplicationSettings;
      const action = ApplicationSettingsActions.loadApplicationSettingsSuccess({ applicationSettings: settings });
      const initialState = {
        applicationSettings:{ region: null } as ApplicationSettings,
        isApplicationSettingsPending: true,
      } as ApplicationSettingsState;

      const result: ApplicationSettingsState = reducer(initialState, action);

      expect(result.applicationSettings).not.toBeNull();
      expect(result.applicationSettings.region).toEqual(settings.region);
      expect(result.applicationSettings.regionSettings).toEqual(settings.regionSettings);
      expect(result.applicationSettings.tenant).toEqual(settings.tenant);
      expect(result.applicationSettings.selectedIndustries).toEqual([]);
      expect(result.isApplicationSettingsPending).toEqual(false);
    });

    it(`should return the applicationSettings and set isApplicationSettingsPending to false on loadApplicationSettingsSuccess`, () => {
      const uSSettings: USSettings = {};
      const settings: ApplicationSettings ={
        region: 'UK',
        regionSettings: uSSettings,
        tenant: '123',
        industry: 'Electrical',
        selectedIndustries: ['Mechanical'],
      } as ApplicationSettings;
      const action = ApplicationSettingsActions.loadApplicationSettingsSuccess({ applicationSettings: settings });
      const initialState = {
        applicationSettings:{ region: null } as ApplicationSettings,
        isApplicationSettingsPending: true,
      } as ApplicationSettingsState;

      const result: ApplicationSettingsState = reducer(initialState, action);

      expect(result.applicationSettings).not.toBeNull();
      expect(result.applicationSettings.region).toEqual(settings.region);
      expect(result.applicationSettings.regionSettings).toEqual(settings.regionSettings);
      expect(result.applicationSettings.tenant).toEqual(settings.tenant);
      expect(result.applicationSettings.selectedIndustries).toEqual([DiscriminatorIndustry.Mechanical]);
      expect(result.isApplicationSettingsPending).toEqual(false);
    });

    it('should set isApplicationSettingsPending to true on loadApplicationSettings', () => {
      const action = ApplicationSettingsActions.loadApplicationSettings();
      const state = {
        applicationSettings: { region: null } as ApplicationSettings,
        isApplicationSettingsPending: false,
      } as ApplicationSettingsState;

      const result: ApplicationSettingsState = reducer(state, action);

      //state values should be the same, only isApplicationSettingsPending should change to true
      expect(result.isApplicationSettingsPending).toEqual(true);
      expect(result.applicationSettings).not.toBeNull();
      expect(result.applicationSettings.region).toEqual(state.applicationSettings.region);
      expect(result.applicationSettings.tenant).toEqual(state.applicationSettings.tenant);
      expect(result.applicationSettings.regionSettings).toEqual(state.applicationSettings.regionSettings);
    });

    it('should set isApplicationSettingsPending to true on SaveCompanySettings', () => {
      const settings: ApplicationSettings = {
        region: 'UK',
        regionSettings: {},
        tenant: '123',
      } as ApplicationSettings;
      const action = ApplicationSettingsActions.saveApplicationSettings({ applicationSettings: settings });
      const state = {
        applicationSettings:{ region: null }  as ApplicationSettings,
        isApplicationSettingsPending: false,
      }as ApplicationSettingsState;

      const result: ApplicationSettingsState = reducer(state, action);

      //state values should be the same, only isApplicationSettingsPending should change to true
      expect(result.isApplicationSettingsPending).toEqual(true);
    });

    it('should set isApplicationSettingsPending to false on applicationSettingsFailure', () => {
      const action = ApplicationSettingsActions.applicationSettingsFailure(<any>{});
      const state = {
        region: 'UK',
        isApplicationSettingsPending: true,
      } as;

      const result: ApplicationSettingsState = reducer(state, action);

      expect(result.isApplicationSettingsPending).toEqual(false);
    });

    it('should set isApplicationSettingsPending to false on loadApplicationSettingsFailure', () => {
      const action = ApplicationSettingsActions.loadApplicationSettingsFailure(<any>{});
      const state = <any>{
        region: 'UK',
        isApplicationSettingsPending: true,
      };

      const result: ApplicationSettingsState = reducer(state, action);

      expect(result.isApplicationSettingsPending).toEqual(false);
    });

    it('should reset applicationSettings object when a clearApplicationSettings action is dispatched', () => {
      const action = ApplicationSettingsActions.clearApplicationSettings();
      const state = <any>{ applicationSettings: <any>{ tenant: '2000' }, isCompanySettingsPending: false };

      const result: ApplicationSettingsState = reducer(state, action);

      expect(result.isApplicationSettingsPending).toBeFalsy();
      expect(result.applicationSettings).toEqual(<any>{ region: null });
    });

    it(`should return the applicationSettings and set isApplicationSettingsPending to false on saveApplicationSettingsSuccess`, () => {
      const settings: ApplicationSettings = {
        region: 'US',
        industry: 'Mechanical',
        regionSettings: <any>{},
        tenant: '123',
        selectedIndustries: [DiscriminatorIndustry.Mechanical],
      } as ApplicationSettings;
      const action = ApplicationSettingsActions.saveApplicationSettingsSuccess({ applicationSettings: settings });
      const initialState = <any>{
        applicationSettings: <any>{ region: null },
        isApplicationSettingsPending: true,
      };

      const result: ApplicationSettingsState = reducer(initialState, action);

      expect(result.applicationSettings).not.toBeNull();
      expect(result.applicationSettings.region).toEqual(settings.region);
      expect(result.applicationSettings.regionSettings).toEqual(settings.regionSettings);
      expect(result.applicationSettings.tenant).toEqual(settings.tenant);
      expect(result.applicationSettings.industry).toEqual(settings.industry);
      expect(result.applicationSettings.selectedIndustries).toEqual([DiscriminatorIndustry.Mechanical]);
      expect(result.isApplicationSettingsPending).toEqual(false);
    });
    it('should set isApplicationSettingsPending to true while building application settings for region', () => {
      const settings: ApplicationSettings = <any>{
        region: 'US',
        industry: 'Mechanical',
        regionSettings: <any>{},
        tenant: '123',
      };
      const action = ApplicationSettingsActions.buildApplicationSettings({ applicationSettings: settings });
      const initialState = <any>{
        isApplicationSettingsPending: false,
      };

      const result: ApplicationSettingsState = reducer(initialState, action);

      expect(result.isApplicationSettingsPending).toBeTruthy();
    });

    it('should set isApplicationSettingsPending to false while select region', () => {
      const settings: ApplicationSettings = {} as ApplicationSettings;
      const initialState ={
        isApplicationSettingsPending: true,
      } as ApplicationSettingsState;
      const state = Object.freeze({ ...initialState });
      const action = ApplicationSettingsActions.selectRegionForApplicationSettings({ applicationSettings: settings });

      const newState = reducer(state, action);

      expect(newState.isApplicationSettingsPending).toBeFalse();
    });

    it('should set applicationSettings while select region', () => {
      const expectedApplicationSettings: ApplicationSettings = {
        region: 'UK',
      } as ApplicationSettings;
      const initialState = {
        applicationSettings: <ApplicationSettings>{ region: null },
      } as ApplicationSettingsState;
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
      const initialState = <any>{
        applicationSettings: <any>{ region: null },
        isApplicationSettingsPending: true,
      };

      const result: ApplicationSettingsState = reducer(initialState, action);
      expect(result.isApplicationSettingsPending).toEqual(false);
    });
  });
  describe('unknown action', () => {
    it('should return the previous state', () => {
      const action = {} as any;

      const result = reducer(initialState, action);

      expect(result).toBe(initialState);
    });
  });
});
