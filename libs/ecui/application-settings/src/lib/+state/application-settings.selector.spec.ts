import { CompanySettings, UKSettings } from '../models/company-settings.model';
import { applicationSettingsQuery } from './application-settings.selector';

describe('ApplicationSettings Selectors', () => {
  let storeState;
  let storeStateNotLoaded;

  const settings: CompanySettings = {
    region: 'UK',
    industry: 'Mechanical',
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
        companySettings: <CompanySettings>{ region: null },
        selectedCustomerId: null
      }
    };
  });

  it('getUserAppData should return the user app settings object', () => {
    const result = applicationSettingsQuery.getUserAppData(storeState);
    expect(result).not.toBeNull();
  });

  it('getUserAppDataLoaded should return the "userAppDataLoaded" status', () => {
    const result = applicationSettingsQuery.getUserAppDataLoaded(storeState);
    expect(result).toBeFalsy();
  });
});
