import { ApplicationSettings, RegionalSettings } from '@hcworkspace/shared/application-settings/model';
import { applicationSettingsQuery } from './application-settings.selectors';

describe('ApplicationSettings Selectors', () => {
  let storeState;
  let storeStateNotLoaded;

  const settings: ApplicationSettings = <any>{
    region: 'UK',
    tenant: '9999',
    regionSettings: <RegionalSettings>{},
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
      expect(result).toEqual(<RegionalSettings>{});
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
  });
  it('getCompanyDetails should return the company details from state', () => {
    const companyDetails = { name: 'Test Company', id: '12345' };
    storeState = {
      applicationSettings: {
        ...storeState.applicationSettings,
        companyDetails: companyDetails,
      },
    };

    const result = applicationSettingsQuery.getCompanyDetails(storeState);
    expect(result).toEqual(companyDetails);
  });

  it('getCompanyDetails should return undefined when company details are not present', () => {
    storeStateNotLoaded = {
      applicationSettings: {
        ...storeStateNotLoaded.applicationSettings,
        companyDetails: undefined,
      },
    };

    const result = applicationSettingsQuery.getCompanyDetails(storeStateNotLoaded);
    expect(result).toBeUndefined();
  });

  it('getCompanyDetailsError should return error details when error type is "companyDetails"', () => {
    const errorDetails = { message: 'Failed to save company details', code: 500 };
    storeState = {
      applicationSettings: {
        ...storeState.applicationSettings,
        error: { type: 'companyDetails', details: errorDetails },
      },
    };

    const result = applicationSettingsQuery.getCompanyDetailsError(storeState);
    expect(result).toEqual(errorDetails);
  });

  it('getCompanyDetailsError should return null when error type is not "companyDetails"', () => {
    storeState = {
      applicationSettings: {
        ...storeState.applicationSettings,
        error: { type: 'otherError', details: { message: 'Some other error' } },
      },
    };

    const result = applicationSettingsQuery.getCompanyDetailsError(storeState);
    expect(result).toBeNull();
  });

  it('getCompanyDetailsError should return null when error is null', () => {
    storeState = {
      applicationSettings: {
        ...storeState.applicationSettings,
        error: null,
      },
    };

    const result = applicationSettingsQuery.getCompanyDetailsError(storeState);
    expect(result).toBeNull();
  });

  it('getCompanyDetailsError should return null when error is undefined', () => {
    storeState = {
      applicationSettings: {
        ...storeState.applicationSettings,
        error: undefined,
      },
    };

    const result = applicationSettingsQuery.getCompanyDetailsError(storeState);
    expect(result).toBeNull();
  });

  describe('getIsCompanyDetailsLoaded', () => {
    [true, false].forEach((isLoaded) => {
      it(`should return ${isLoaded} when isCompanyDetailsLoaded is ${isLoaded}`, () => {
        storeState = {
          applicationSettings: {
            ...storeState.applicationSettings,
            isCompanyDetailsLoaded: isLoaded,
          },
        };
        const result = applicationSettingsQuery.getIsCompanyDetailsLoaded(storeState);
        expect(result).toBe(isLoaded);
      });
    });
  });
});
