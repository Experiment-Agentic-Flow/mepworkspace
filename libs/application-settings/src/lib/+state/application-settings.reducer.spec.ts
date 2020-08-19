import {
  applicationSettingsReducer,
  initialStateAppSettings,
  ApplicationSettingsState
} from './application-settings.reducer';
import { UKSettings, CompanySettings, UserData } from '@hcworkspace/data-models/estimate-models';
import {
  LoadCompanySettings,
  CompanySettingsLoaded,
  ApplicationSettingsError,
  ClearCompanySettings,
  UserAppSettingsLoaded, AddCompanySettings
} from './application-settings.actions';

describe('ApplicationSettings Reducer', () => {
  describe('valid ApplicationSettings actions', () => {
    it('should return the previous state', () => {
      const action = {} as any;

      const result = applicationSettingsReducer(initialStateAppSettings, action);

      expect(result).toBe(initialStateAppSettings);
    });

    it('should return the companySettings and set isCompanySettingsPending to false on CompanySettingsLoaded', () => {
      const ukSettings: UKSettings = {
        luckinsIdentifier: '123444444',
        contractManagementEnabled: true
      };
      const settings: CompanySettings = <any>{
        region: 'UK',
        regionSettings: ukSettings,
        tenant: '123'
      };
      const action = new CompanySettingsLoaded(settings);
      const initialState = <any>{
        companySettings: <any>{ region: null },
        isCompanySettingsPending: true
      };

      const result: ApplicationSettingsState = applicationSettingsReducer(initialState, action);

      expect(result.companySettings).not.toBeNull();
      expect(result.companySettings.region).toEqual(settings.region);
      expect(result.companySettings.regionSettings).toEqual(settings.regionSettings);
      expect(result.companySettings.tenant).toEqual(settings.tenant);
      expect(result.isCompanySettingsPending).toEqual(false);
    });

    it('should set isCompanySettingsPending to true on LoadCompanySettings', () => {
      const accountId: string = 'customerId';
      const action = new LoadCompanySettings(accountId);
      const state = <any>{
        companySettings: <any>{ region: null },
        isCompanySettingsPending: false
      };

      const result: ApplicationSettingsState = applicationSettingsReducer(state, action);

      //state values should be the same, only isCompanySettingsPending should change to true
      expect(result.isCompanySettingsPending).toEqual(true);
      expect(result.selectedCustomerId).toEqual(accountId);
      expect(result.companySettings).not.toBeNull();
      expect(result.companySettings.region).toEqual(state.companySettings.region);
      expect(result.companySettings.tenant).toEqual(state.companySettings.tenant);
      expect(result.companySettings.regionSettings).toEqual(state.companySettings.regionSettings);
    });

    it('should set isCompanySettingsPending to true on AddCompanySettings', () => {
      const action = new AddCompanySettings(<CompanySettings>{});
      const state = <any>{
        companySettings: <any>{ region: null },
        isCompanySettingsPending: false
      };

      const result: ApplicationSettingsState = applicationSettingsReducer(state, action);

      //state values should be the same, only isCompanySettingsPending should change to true
      expect(result.isCompanySettingsPending).toEqual(true);
    });


    it('should set isCompanySettingsPending to false on ApplicationSettingsError', () => {
      const action = new ApplicationSettingsError(<any>{});
      const state = <any>{
        region: 'UK',
        isCompanySettingsPending: true
      };

      const result: ApplicationSettingsState = applicationSettingsReducer(state, action);

      expect(result.isCompanySettingsPending).toEqual(false);
    });

    it('should reset companySettings object when a ClearCompanySettings action is dispatched and settings.tenant is different than previous', () => {
      const action = new ClearCompanySettings('1000');
      const state = <any>{ companySettings: <any>{ tenant: '2000' }, isCompanySettingsPending: false };

      const result: ApplicationSettingsState = applicationSettingsReducer(state, action);

      expect(result.selectedCustomerId).toBeNull();
      expect(result.isCompanySettingsPending).toBeFalsy();
      expect(result.companySettings).toEqual(<any>{ region: null });
    });

    it('should NOT reset companySettings object when a ClearCompanySettings action is dispatched and settings.tenant is the same as previous', () => {
      const currentId = '2000';
      const ukSettings: UKSettings = {
        luckinsIdentifier: '1111111111111111111',
        contractManagementEnabled: true
      };
      const settings: CompanySettings = <any>{
        region: 'UK',
        regionSettings: ukSettings,
        tenant: currentId
      };
      const state = <any>{
        selectedCustomerId: currentId,
        isCompanySettingsPending: false,
        companySettings: settings
      };

      const action = new ClearCompanySettings(currentId);
      const result: ApplicationSettingsState = applicationSettingsReducer(state, action);

      expect(result.selectedCustomerId).toEqual(action.payload);
      expect(result.isCompanySettingsPending).toEqual(state.isCompanySettingsPending);
      expect(result.companySettings).toEqual(state.companySettings);
    });

    it('should return the userAppSettings and set userAppDataLoaded to true on UserAppSettingsLoaded', () => {
      const settings: UserData = <any>{
        id: '21',
        value: 'mock user data'
      };

      const action = new UserAppSettingsLoaded(settings);
      const initialState = <any>{
        userAppSettings: <any>{ value: null },
        userAppDataLoaded: false
      };

      const result: ApplicationSettingsState = applicationSettingsReducer(initialState, action);

      expect(result.userAppSettings).not.toBeNull();
      expect(result.userAppDataLoaded).toEqual(true);
    });
  });
});
