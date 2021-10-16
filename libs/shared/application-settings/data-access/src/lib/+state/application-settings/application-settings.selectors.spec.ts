import { USSettings } from '@hcworkspace/data-models/estimate-models';
import { ApplicationSettings, DiscriminatorIndustry } from '@hcworkspace/shared/application-settings/model';
import { applicationSettingsQuery } from './application-settings.selectors';

describe('ApplicationSettings Selectors', () => {
  let storeState;
  let storeStateNotLoaded;

  const settings: ApplicationSettings = {
    region: 'UK',
    industry: DiscriminatorIndustry.Mechanical,
    tenant: '9999',
    regionSettings: <USSettings>{},
    isEditMode: false,
  };

  beforeEach(() => {
    storeState = {
      applicationSettings: {
        isCompanySettingsPending: false,
        applicationSettings: settings,
        selectedCustomerId: '9999',
      },
    };

    storeStateNotLoaded = {
      applicationSettings: {
        isCompanySettingsPending: false,
        applicationSettings: <ApplicationSettings>{ region: null },
        selectedCustomerId: null,
      },
    };
  });

  describe('ApplicationSettings Selectors', () => {
    it('getApplicationSettings should return the application settings object', () => {
      const result = applicationSettingsQuery.getApplicationSettings(storeState);
      expect(result).not.toBeNull();
      expect(result.region).toBe('UK');
      expect(result.tenant).toBe('9999');
    });

    it('getRegionSettings should return the region settings object', () => {
      const result = applicationSettingsQuery.getRegionSettings(storeState);
      expect(result).toEqual(<USSettings>{});
    });

    //Application
    it('getApplicationSettingsPending should return the "isApplicationSettingsPending" status', () => {
      const result = applicationSettingsQuery.getApplicationSettingsPending(storeState);
      expect(result).toBeFalsy();
    });

    it('getRegion should return the region from the applicationSettings object from state', () => {
      const result = applicationSettingsQuery.getRegion(storeState);

      expect(result).not.toBeNull();
      expect(result).toBe('UK');
    });

    it('getRegion should return null when applicationSettings is null', () => {
      storeStateNotLoaded = {
        applicationSettings: {
          ...storeStateNotLoaded.applicationSettings,
          applicationSettings: null,
        },
      };
      const result = applicationSettingsQuery.getRegion(storeStateNotLoaded);
      expect(result).toBeNull();
    });

    it('getIsValidRegion should return true when the region is not null or undefined', () => {
      const result = applicationSettingsQuery.getIsValidRegion(storeState);

      expect(result).toBe(true);
    });

    it('getIsValidRegion should return false when the region is null or undefined', () => {
      const result = applicationSettingsQuery.getIsValidRegion(storeStateNotLoaded);

      expect(result).toBe(false);
    });

    it('getIndustry should return the industry from the applicationSettings object from state', () => {
      const result = applicationSettingsQuery.getIndustry(storeState);

      expect(result).not.toBeNull();
      expect(result).toBe('Mechanical');
    });
    it('getIndustry should return  null when applicationSettings  is null ', () => {
      const storeStateValue = {
        applicationSettings: {
          applicationSettings: null,
        },
      };
      const result = applicationSettingsQuery.getIndustry(storeStateValue);

      expect(result).toBeNull();
    });
  });
});
