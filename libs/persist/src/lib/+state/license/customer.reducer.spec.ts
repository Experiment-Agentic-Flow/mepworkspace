import { CustomerLoaded, CompanySettingsLoaded, LoadCompanySettings, CustomerLoadError } from './customer.actions';
import { CustomerState, Customer, initialStateCust, customerReducer } from './customer.reducer';
import { CompanySettings, UKSettings } from '../../license/models/company-settings.model';

describe('Customer Reducer', () => {
  const getCustomerId = it => it['accountId'];
  let createCustomer;

  beforeEach(() => {
    createCustomer = (accountId: string, accountName = ''): Customer => ({
      accountId,
      accountName: accountName || `name-${accountId}`,
      expiration: '',
      licenseState: 1,
      sku: '',
      uuid: ''
    });
  });

  describe('valid Customer actions ', () => {
    it('should return set the list of known Customer', () => {
      const customers = [createCustomer('123', 'Company A'), createCustomer('xyz', 'Company B')];
      const action = new CustomerLoaded(customers);
      const result: CustomerState = customerReducer(initialStateCust, action);
      const selId: string = getCustomerId(result.list[1]);

      expect(result.loaded).toBe(true);
      expect(result.list.length).toBe(2);
      expect(selId).toBe('xyz');
    });
  });

  describe('unknown action', () => {
    it('should return the initial state', () => {
      const action = {} as any;
      const result = customerReducer(initialStateCust, action);

      expect(result).toBe(initialStateCust);
    });
  });

  it('should return the companySettings and set isCompanySettingsPending to false on CompanySettingsLoaded', () => {
    const ukSettings: UKSettings = {
      luckinsIdentifier: "123444444",
      contractManagementEnabled: true
    }
    const settings: CompanySettings = <any>{
      region: 'UK',
      regionSettings: ukSettings,
      tenant: '123'
    };
    const action = new CompanySettingsLoaded(settings);
    const initialState = <any>{ loaded: true, customer: <any>{}, companySettings: <any>{ region: null }, isCompanySettingsPending: true };

    const result: CustomerState = customerReducer(initialState, action);

    expect(result.companySettings).not.toBeNull();
    expect(result.companySettings.region).toEqual(settings.region);
    expect(result.companySettings.regionSettings).toEqual(settings.regionSettings);
    expect(result.companySettings.tenant).toEqual(settings.tenant);
    expect(result.isCompanySettingsPending).toEqual(false);
  });

  it('should set isCompanySettingsPending to true on LoadCompanySettings', () => {
    const action = new LoadCompanySettings(<any>{});
    const state = <any>{ loaded: false, customer: <any>{}, companySettings: <any>{ region: null }, isCompanySettingsPending: false };

    const result: CustomerState = customerReducer(state, action);

    //state values should be the same, only isCompanySettingsPending should change to true
    expect(result.isCompanySettingsPending).toEqual(true);
    expect(result.loaded).toEqual(state.loaded);
    expect(result.customer).toEqual(state.customer);
    expect(result.companySettings).not.toBeNull();
    expect(result.companySettings.region).toEqual(state.companySettings.region);
    expect(result.companySettings.tenant).toEqual(state.companySettings.tenant);
    expect(result.companySettings.regionSettings).toEqual(state.companySettings.regionSettings);
  });

  it('should set isCompanySettingsPending to false on CustomerLoadError', () => {
    const action = new CustomerLoadError(<any>{});
    const state = <any>{
      loaded: false,
      customer: <any>{},
      region: 'UK',
      isCompanySettingsPending: true,
      error: 'Error'
    };

    const result: CustomerState = customerReducer(state, action);

    expect(result.isCompanySettingsPending).toEqual(false);
  });
});
