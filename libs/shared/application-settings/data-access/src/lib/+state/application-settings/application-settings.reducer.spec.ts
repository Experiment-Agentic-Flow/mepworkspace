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

    it(`should return the applicationSettings and set isApplicationSettingsPending to false 
      and set selected industries to the value of the current industry if selected Industries is null on loadApplicationSettingsSuccess`, () => {
      const uSSettings: USSettings = {};
      const settings: ApplicationSettings = <any>{
        region: 'UK',
        regionSettings: uSSettings,
        tenant: '123',
        industry: 'Electrical',
      };
      const action = ApplicationSettingsActions.loadApplicationSettingsSuccess({ applicationSettings: settings });
      const initialState = <any>{
        applicationSettings: <any>{ region: null },
        isApplicationSettingsPending: true,
      };

      const result: ApplicationSettingsState = reducer(initialState, action);

      expect(result.applicationSettings).not.toBeNull();
      expect(result.applicationSettings.region).toEqual(settings.region);
      expect(result.applicationSettings.regionSettings).toEqual(settings.regionSettings);
      expect(result.applicationSettings.tenant).toEqual(settings.tenant);
      expect(result.applicationSettings.selectedIndustries).toEqual([DiscriminatorIndustry.Electrical]);
      expect(result.isApplicationSettingsPending).toEqual(false);
    });

    it(`should return the applicationSettings and set isApplicationSettingsPending to false 
    and set selected industries to the value of the current industry if selected Industries is empty on loadApplicationSettingsSuccess`, () => {
      const uSSettings: USSettings = {};
      const settings: ApplicationSettings = <any>{
        region: 'UK',
        regionSettings: uSSettings,
        tenant: '123',
        industry: 'Electrical',
        selectedIndustries: [],
      };
      const action = ApplicationSettingsActions.loadApplicationSettingsSuccess({ applicationSettings: settings });
      const initialState = <any>{
        applicationSettings: <any>{ region: null },
        isApplicationSettingsPending: true,
      };

      const result: ApplicationSettingsState = reducer(initialState, action);

      expect(result.applicationSettings).not.toBeNull();
      expect(result.applicationSettings.region).toEqual(settings.region);
      expect(result.applicationSettings.regionSettings).toEqual(settings.regionSettings);
      expect(result.applicationSettings.tenant).toEqual(settings.tenant);
      expect(result.applicationSettings.selectedIndustries).toEqual([DiscriminatorIndustry.Electrical]);
      expect(result.isApplicationSettingsPending).toEqual(false);
    });

    it(`should return the applicationSettings and set isApplicationSettingsPending to false 
    and should not set selected industries to the value of the current industry if selected Industries is not empty`, () => {
      const uSSettings: USSettings = {};
      const settings: ApplicationSettings = <any>{
        region: 'UK',
        regionSettings: uSSettings,
        tenant: '123',
        industry: 'Electrical',
        selectedIndustries: ['Mechanical'],
      };
      const action = ApplicationSettingsActions.loadApplicationSettingsSuccess({ applicationSettings: settings });
      const initialState = <any>{
        applicationSettings: <any>{ region: null },
        isApplicationSettingsPending: true,
      };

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
      const state = <any>{
        applicationSettings: <any>{ region: null },
        isApplicationSettingsPending: false,
      };

      const result: ApplicationSettingsState = reducer(state, action);

      //state values should be the same, only isApplicationSettingsPending should change to true
      expect(result.isApplicationSettingsPending).toEqual(true);
      expect(result.applicationSettings).not.toBeNull();
      expect(result.applicationSettings.region).toEqual(state.applicationSettings.region);
      expect(result.applicationSettings.tenant).toEqual(state.applicationSettings.tenant);
      expect(result.applicationSettings.regionSettings).toEqual(state.applicationSettings.regionSettings);
    });

    it('should set isApplicationSettingsPending to true on SaveCompanySettings', () => {
      const settings: ApplicationSettings = <any>{
        region: 'UK',
        regionSettings: {},
        tenant: '123',
      };
      const action = ApplicationSettingsActions.saveApplicationSettings({ applicationSettings: settings });
      const state = <any>{
        applicationSettings: <any>{ region: null },
        isApplicationSettingsPending: false,
      };

      const result: ApplicationSettingsState = reducer(state, action);

      //state values should be the same, only isApplicationSettingsPending should change to true
      expect(result.isApplicationSettingsPending).toEqual(true);
    });

    it('should set isApplicationSettingsPending to false on applicationSettingsFailure', () => {
      const action = ApplicationSettingsActions.applicationSettingsFailure(<any>{});
      const state = <any>{
        region: 'UK',
        isApplicationSettingsPending: true,
      };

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

    it(`should return the applicationSettings and set isApplicationSettingsPending to false on saveApplicationSettingsSuccess
        and set selected industries to the value of the current industry if selected Industries is not set on loadApplicationSettingsSuccess`, () => {
      const settings: ApplicationSettings = <any>{
        region: 'US',
        industry: 'Mechanical',
        regionSettings: <any>{},
        tenant: '123',
      };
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
      const action = ApplicationSettingsActions.selectRegionForApplicationSettings();
      const initialState = <any>{
        isApplicationSettingsPending: true,
      };

      const result: ApplicationSettingsState = reducer(initialState, action);

      expect(result.isApplicationSettingsPending).toBeFalsy();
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
