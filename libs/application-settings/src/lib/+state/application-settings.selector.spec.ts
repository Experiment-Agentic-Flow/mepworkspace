import { applicationSettingsQuery } from './application-settings.selector';
import { EUSettings, CompanySettings, DiscriminatorIndustry } from '@hcworkspace/data-models/estimate-models';

describe('ApplicationSettings Selectors', () => {
  let storeState;
  let storeStateNotLoaded;

  const settings: CompanySettings = {
    region: 'UK',
    industry: DiscriminatorIndustry.Mechanical,
    tenant: '9999',
    regionSettings: <EUSettings>{
      luckinsIdentifier: '1222312313',
      contractManagementEnabled: true
    },
    isEditMode: false
  };

  beforeEach(() => {
    storeState = {
      applicationSettings: {
        isCompanySettingsPending: false,
        companySettings: settings,
        selectedCustomerId: '9999'
      }
    };

    storeStateNotLoaded = {
      applicationSettings: {
        isCompanySettingsPending: false,
        companySettings: <CompanySettings>{ region: null },
        selectedCustomerId: null
      }
    };
  });

  it('getCompanySettings should return the company settings object', () => {
    const result = applicationSettingsQuery.getCompanySettings(storeState);

    expect(result).not.toBeNull();
    expect(result.region).toBe('UK');
    expect(result.tenant).toBe('9999');
    expect(result.regionSettings).toEqual(<EUSettings>{
      luckinsIdentifier: '1222312313',
      contractManagementEnabled: true
    });
  });

  it('getRegionSettings should return the region settings object', () => {
    const result = applicationSettingsQuery.getRegionSettings(storeState);
    expect(result).toEqual(<EUSettings>{
      luckinsIdentifier: '1222312313',
      contractManagementEnabled: true
    });
  });

  it('getCompanySettingsPending should return the "isCompanySettingsPending" status', () => {
    const result = applicationSettingsQuery.getCompanySettingsPending(storeState);
    expect(result).toBeFalsy();
  });

  it('getRegion should return the region from the companySettings object from state', () => {
    const result = applicationSettingsQuery.getRegion(storeState);

    expect(result).not.toBeNull();
    expect(result).toBe('UK');
  });

  it('getRegion should return null when companySettings is null', () => {
    storeStateNotLoaded = {
      applicationSettings: {
        ...storeStateNotLoaded.applicationSettings,
        companySettings: null
      }
    };
    const result = applicationSettingsQuery.getRegion(storeStateNotLoaded);
    expect(result).toBeNull();
  });

  it('getUserAppData should return the user app settings object', () => {
    const result = applicationSettingsQuery.getUserAppData(storeState);
    expect(result).not.toBeNull();
  });

  it('getUserAppDataLoaded should return the "userAppDataLoaded" status', () => {
    const result = applicationSettingsQuery.getUserAppDataLoaded(storeState);
    expect(result).toBeFalsy();
  });

  it('getIsValidRegion should return true when the region is not null or undefined', () => {
    const result = applicationSettingsQuery.getIsValidRegion(storeState);

    expect(result).toBe(true);
  });

  it('getIsValidRegion should return false when the region is null or undefined', () => {
    const result = applicationSettingsQuery.getIsValidRegion(storeStateNotLoaded);

    expect(result).toBe(false);
  });

  it('getIndustry should return the industry from the companySettings object from state', () => {
    const result = applicationSettingsQuery.getIndustry(storeState);

    expect(result).not.toBeNull();
    expect(result).toBe('Mechanical');
  });
});
