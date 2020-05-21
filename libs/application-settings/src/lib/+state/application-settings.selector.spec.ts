import { applicationSettingsQuery } from './application-settings.selector';
import { UKSettings, CompanySettings } from '@hcworkspace/data-models/estimate-models';

describe('ApplicationSettings Selectors', () => {
  let storeState;
  let storeStateNotLoaded;

  const settings: CompanySettings = {
    region: 'UK',
    tenant: '9999',
    regionSettings: <UKSettings>{
      luckinsIdentifier: '1222312313',
      contractManagementEnabled: true
    }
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
        companySettings: settings,
        selectedCustomerId: null
      }
    };
  });

  it('getIsCustomerSelected should return false when selectedCustomerId is null', () => {
    const result = applicationSettingsQuery.getIsCustomerSelected(storeStateNotLoaded);
    expect(result).toBeFalsy();
  });

  it('getIsCustomerSelected should return true when selectedCustomerId is not null', () => {
    const result = applicationSettingsQuery.getIsCustomerSelected(storeState);
    expect(result).toBeTruthy();
  });

  it('getCompanySettings should return the company settings when getIsCustomerSelected is true', () => {
    const result = applicationSettingsQuery.getCompanySettings(storeState);

    expect(result).not.toBeNull();
    expect(result.region).toBe('UK');
    expect(result.tenant).toBe('9999');
    expect(result.regionSettings).toEqual(<UKSettings>{
      luckinsIdentifier: '1222312313',
      contractManagementEnabled: true
    });
  });

  it('getCompanySettings should return null company settings when getIsCustomerSelected is false', () => {
    const result = applicationSettingsQuery.getCompanySettings(storeStateNotLoaded);
    expect(result).toBe(null);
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
    const result = applicationSettingsQuery.getRegion(storeStateNotLoaded);
    expect(result).toBeNull();
  });
});
