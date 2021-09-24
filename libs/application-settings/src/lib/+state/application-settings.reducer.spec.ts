import {
  applicationSettingsReducer,
  initialStateAppSettings,
  ApplicationSettingsState,
} from './application-settings.reducer';
import { EUSettings, CompanySettings } from '@hcworkspace/data-models/estimate-models';
import {
  LoadCompanySettings,
  CompanySettingsLoaded,
  ApplicationSettingsError,
  ClearCompanySettings,
  CompanySettingsSaved,
  SaveCompanySettings,
  BuildCompanySettings,
  SelectRegionForCompanySettings,
  UpdateCompanySettingsLoading,
  SaveCompanyWbsForest,
  SaveCompanyWbsForestSuccess,
  SaveDefaultMeasurementUnitsSuccess,
} from './application-settings.actions';

describe('ApplicationSettings Reducer', () => {
  describe('valid ApplicationSettings actions', () => {
    it('should return the previous state', () => {
      const action = {} as any;

      const result = applicationSettingsReducer(initialStateAppSettings, action);

      expect(result).toBe(initialStateAppSettings);
    });

    it('should return the companySettings and set isCompanySettingsPending to false on CompanySettingsLoaded', () => {
      const euSettings: EUSettings = {
        luckinsIdentifier: '123444444'
      };
      const settings: CompanySettings = <any>{
        estimationSettings: { wbsForestId: 'testId', defaultMeasurementUnits: 'US customary units (feet, inches)'},
        region: 'UK',
        regionSettings: euSettings,
        tenant: '123',
      };
      const action = new CompanySettingsLoaded(settings);
      const initialState = <any>{
        companySettings: <any>{ region: null },
        isCompanySettingsPending: true,
      };

      const result: ApplicationSettingsState = applicationSettingsReducer(initialState, action);

      expect(result.companySettings).not.toBeNull();
      expect(result.companySettings.region).toEqual(settings.region);
      expect(result.companySettings.regionSettings).toEqual(settings.regionSettings);
      expect(result.companySettings.tenant).toEqual(settings.tenant);
      expect(result.isCompanySettingsPending).toEqual(false);
    });

    it('should set isCompanySettingsPending to true on LoadCompanySettings', () => {
      const action = new LoadCompanySettings();
      const state = <any>{
        companySettings: <any>{ region: null },
        isCompanySettingsPending: false,
      };

      const result: ApplicationSettingsState = applicationSettingsReducer(state, action);

      //state values should be the same, only isCompanySettingsPending should change to true
      expect(result.isCompanySettingsPending).toEqual(true);
      expect(result.companySettings).not.toBeNull();
      expect(result.companySettings.region).toEqual(state.companySettings.region);
      expect(result.companySettings.tenant).toEqual(state.companySettings.tenant);
      expect(result.companySettings.regionSettings).toEqual(state.companySettings.regionSettings);
    });

    it('should set isCompanySettingsPending to true on SaveCompanySettings', () => {
      const action = new SaveCompanySettings(<CompanySettings>{});
      const state = <any>{
        companySettings: <any>{ region: null },
        isCompanySettingsPending: false,
      };

      const result: ApplicationSettingsState = applicationSettingsReducer(state, action);

      //state values should be the same, only isCompanySettingsPending should change to true
      expect(result.isCompanySettingsPending).toEqual(true);
    });

    it('should set isCompanySettingsPending to false on ApplicationSettingsError', () => {
      const action = new ApplicationSettingsError(<any>{});
      const state = <any>{
        region: 'UK',
        isCompanySettingsPending: true,
      };

      const result: ApplicationSettingsState = applicationSettingsReducer(state, action);

      expect(result.isCompanySettingsPending).toEqual(false);
    });

    it('should reset companySettings object when a ClearCompanySettings action is dispatched', () => {
      const action = new ClearCompanySettings();
      const state = <any>{ companySettings: <any>{ tenant: '2000' }, isCompanySettingsPending: false };

      const result: ApplicationSettingsState = applicationSettingsReducer(state, action);

      expect(result.isCompanySettingsPending).toBeFalsy();
      expect(result.companySettings).toEqual(<any>{ region: null });
    });

    it('should return the companySettings and set isCompanySettingsPending to false on CompanySettingsSaved', () => {
      const settings: CompanySettings = <any>{
        estimationSettings: { wbsForestId: 'testId', defaultMeasurementUnits: 'US customary units (feet, inches)'},
        region: 'US',
        industry: 'Mechanical',
        regionSettings: <any>{},
        tenant: '123',
      };
      const action = new CompanySettingsSaved(settings);
      const initialState = <any>{
        companySettings: <any>{ region: null },
        isCompanySettingsPending: true,
      };

      const result: ApplicationSettingsState = applicationSettingsReducer(initialState, action);

      expect(result.companySettings).not.toBeNull();
      expect(result.companySettings.region).toEqual(settings.region);
      expect(result.companySettings.regionSettings).toEqual(settings.regionSettings);
      expect(result.companySettings.tenant).toEqual(settings.tenant);
      expect(result.companySettings.industry).toEqual(settings.industry);
      expect(result.isCompanySettingsPending).toEqual(false);
    });

    it('should set isCompanySettingsPending to true while building company settings for region', () => {
      const settings: CompanySettings = <any>{
        region: 'US',
        industry: 'Mechanical',
        regionSettings: <any>{},
        tenant: '123',
      };
      const action = new BuildCompanySettings(settings);
      const initialState = <any>{
        isCompanySettingsPending: false,
      };

      const result: ApplicationSettingsState = applicationSettingsReducer(initialState, action);

      expect(result.isCompanySettingsPending).toBeTruthy();
    });

    it('should set isCompanySettingsPending to false while select region', () => {
      const action = new SelectRegionForCompanySettings();
      const initialState = <any>{
        isCompanySettingsPending: true,
      };

      const result: ApplicationSettingsState = applicationSettingsReducer(initialState, action);

      expect(result.isCompanySettingsPending).toBeFalsy();
    });

    it('should set appropriate status to isCompanySettingsPending', () => {
      const initialState = <any>{
        isCompanySettingsPending: false,
      };

      const result1: ApplicationSettingsState = applicationSettingsReducer(
        initialState,
        new UpdateCompanySettingsLoading(true)
      );
      const result2: ApplicationSettingsState = applicationSettingsReducer(
        result1,
        new UpdateCompanySettingsLoading(false)
      );

      expect(result1.isCompanySettingsPending).toBeTruthy();
      expect(result2.isCompanySettingsPending).toBeFalsy();
    });

    it('should set isCompanySettingsPending to true on SaveCompanyWbsForest', () => {
      const action = new SaveCompanyWbsForest(<any>{});
      const state = <any>{
        companySettings: <any>{ region: null },
        isCompanySettingsPending: false,
      };

      const result: ApplicationSettingsState = applicationSettingsReducer(state, action);

      expect(result.isCompanySettingsPending).toEqual(true);
    });

    it('should set companySettings and isCompanySettingsPending to false on SaveCompanyWbsForestSuccess', () => {
      const expectedCompanySettings = <any>{ region: 'UK', estimationSettings: { wbsForestId: 'testId' } };
      const action = new SaveCompanyWbsForestSuccess(expectedCompanySettings);
      const state = <any>{
        companySettings: <any>{ region: 'UK' },
        isCompanySettingsPending: true,
      };

      const result: ApplicationSettingsState = applicationSettingsReducer(state, action);

      expect(result.isCompanySettingsPending).toEqual(false);
      expect(result.companySettings).toEqual(expectedCompanySettings);
    });

    it('should set companySettings and isCompanySettingsPending to false on SaveDefaultMeasurementUnitsSuccess', () => {
      const expectedCompanySettings = <any>{ region: 'UK', estimationSettings: { wbsForestId: 'testId', defaultMeasurementUnits: 'US customary units (feet, inches)'} };
      const action = new SaveDefaultMeasurementUnitsSuccess(expectedCompanySettings);
      const state = <any>{
        companySettings: <any>{ region: 'UK' },
        isCompanySettingsPending: true,
      };

      const result: ApplicationSettingsState = applicationSettingsReducer(state, action);

      expect(result.isCompanySettingsPending).toEqual(false);
      expect(result.companySettings).toEqual(expectedCompanySettings);
    });
  });
});
