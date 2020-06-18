import { browser } from 'protractor/built';
import { HttpService } from '../../src/libs/summary/pricedItems/utils/http.service';
import { CompanySettings } from '../data-setup/company-settings/company-settings';
import { AuthInfo } from '../data-setup/state/auth-info';
import { CustomerInfo } from '../data-setup/state/customer-info';

export class StateHandler {
  constructor() {
    let baseFqdn: string;
    let webServer: string;
    const urlPrefix = 'https://';
    switch (process.env.TEST_ENV) {
      case 'STG':
        baseFqdn = process.env.STG_BASE_URL.replace(urlPrefix, '');
        webServer = process.env.STG_WS_URL;
        break;
      case 'DEV':
        baseFqdn = process.env.DEV_BASE_URL.replace(urlPrefix, '');
        webServer = process.env.DEV_WS_URL;
        break;
      default:
        baseFqdn = process.env.QA_BASE_URL.replace(urlPrefix, '');
        webServer = process.env.DEV_WS_URL;
        break;
    }
    this.BaseFqdn = baseFqdn;
    this.WebServer = webServer;
  }

  BaseFqdn: string;
  WebServer: string;

  public async GetEstimatePropertyValue(key: string, index: number = 0) {
    return await browser.executeScript(
      "return JSON.parse(window.localStorage.getItem('estimates')).estimateList[" + index + '].' + key + ';'
    );
  }

  public async GetCompanySettingsPropertyValue(key: string) {
    return await browser.executeScript(
      "return JSON.parse(window.localStorage.getItem('applicationSettings')).companySettings." + key + ';'
    );
  }

  public async ResetRegionSettings(customerName: string) {
    const httpService = new HttpService();
    const companySettingsEndpoint = '/companysettings';
    const companySettingsUrl = this.WebServer + companySettingsEndpoint;

    const accessToken = (await this.GetAuthInfo()).accessToken;
    httpService.headers['Authorization'] = `Bearer ${accessToken}`;

    const accountId = await this.GetCustomersInfo(customerName);
    const companySettings = await httpService.get<CompanySettings>(
      companySettingsUrl + companySettingsEndpoint + '/' + accountId
    );
    companySettings.Region = '';
    companySettings.Tenant = accountId;

    await httpService.post(companySettingsUrl + companySettingsEndpoint, companySettings);
  }

  public async SetEULACookie() {
    await browser.manage().addCookie({ name: 'MEPEula', value: 'yes', path: '/', domain: this.BaseFqdn });
  }

  private async GetAuthInfo(): Promise<AuthInfo> {
    try {
      let authInfo: AuthInfo;
      let i = 0;
      do {
        authInfo = await browser.executeScript("return JSON.parse(window.localStorage.getItem('auth'));");
        i = i + 1;
      } while (authInfo.accessToken === null || i === 25);
      return authInfo;
    } catch (e) {
      throw e;
    }
  }

  private async GetCustomersInfo(customerName: string) {
    try {
      let accountId: string;
      let i = 0;
      do {
        const customersInfo: CustomerInfo = await browser.executeScript(
          "return JSON.parse(window.localStorage.getItem('customer'));"
        );
        accountId = customersInfo.list.find(customer => customer.accountName === customerName).accountId;
        i = i + 1;
      } while (!accountId || i === 25);
      return accountId;
    } catch (e) {
      throw e;
    }
  }
}
