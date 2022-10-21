import { USSettings } from '@hcworkspace/data-models/estimate-models';
import { ApplicationSettings } from '@hcworkspace/shared/application-settings/model';
import * as ApplicationSettingsActions from './application-settings.actions';
import { HcuiApplicationSettingsState, hcuiInitialState, reducer } from './application-settings.reducer';

describe('ApplicationSettings Reducer', () => {
  describe('valid ApplicationSettings actions', () => {
    it('should return the previous state', () => {
      const action = {} as any;

      const result = reducer(hcuiInitialState, action);

      expect(result).toBe(hcuiInitialState);
    });

    it('should set the applicationSettings and set isApplicationSettingsPending to false on saveApplicationWbsForestSuccess', () => {
      const uSSettings: USSettings = {};
      const settings: ApplicationSettings = <any>{
        region: 'UK',
        regionSettings: uSSettings,
        tenant: '123',
      };
      const action = ApplicationSettingsActions.saveApplicationWbsForestSuccess({ applicationSettings: settings });
      const initialState = <any>{
        applicationSettings: <any>{ region: null },
        isApplicationSettingsPending: true,
      };

      const result: HcuiApplicationSettingsState = reducer(initialState, action);

      expect(result.applicationSettings).not.toBeNull();
      expect(result.applicationSettings.region).toEqual(settings.region);
      expect(result.applicationSettings.regionSettings).toEqual(settings.regionSettings);
      expect(result.applicationSettings.tenant).toEqual(settings.tenant);
      expect(result.isApplicationSettingsPending).toEqual(false);
    });

    it('should set isApplicationSettingsPending to true and loaded to false on saveApplicationWbsForest', () => {
      const uSSettings: USSettings = {};
      const settings: ApplicationSettings = <any>{
        region: 'UK',
        regionSettings: uSSettings,
        tenant: '123',
      };
      const action = ApplicationSettingsActions.saveApplicationWbsForest({ applicationSettings: settings });
      const state = <any>{
        applicationSettings: <any>{ region: null },
        isApplicationSettingsPending: false,
        loaded: true,
      };

      const result: any = reducer(state, action);

      //state values should be the same, only isApplicationSettingsPending should change to true
      expect(result.isApplicationSettingsPending).toEqual(true);
      expect(result.loaded).toEqual(false);
      expect(result.error).toBeNull();
    });

    it('should set isApplicationSettingsPending to false and set the error text on saveApplicationWbsForestFailure', () => {
      const action = ApplicationSettingsActions.saveApplicationWbsForestFailure(<any>{ error: 'test error' });
      const state = <any>{
        isApplicationSettingsPending: true,
      };

      const result: HcuiApplicationSettingsState = reducer(state, action);

      expect(result.isApplicationSettingsPending).toEqual(false);
      expect(result.error).toEqual('test error');
    });
  });
  describe('unknown action', () => {
    it('should return the previous state', () => {
      const action = {} as any;

      const result = reducer(hcuiInitialState, action);

      expect(result).toBe(hcuiInitialState);
    });
  });
});
