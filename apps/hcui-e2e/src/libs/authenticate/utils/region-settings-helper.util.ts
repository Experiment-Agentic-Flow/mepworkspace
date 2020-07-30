import { browser } from "protractor";
import { HttpService } from '../../summary/pricedItems/utils/http.service';

export type Region = 'UK' | 'US' | 'CA' | 'CH';
interface CustomerInfo {
  selectedId: string,
  list: { accountId: string, accountName: string }[],
  companySettings:{
    regionSettings:{luckinsIdentifier:string,contractManagementEnabled:boolean}
  }
}

interface Estimates {
  estimateList: { name: string, region: string }[]
}

interface Licenses {
  featureData: { TruEst_UKLicense: string, TruEst_MCAA_Labor: string }[]
}

export class CompanySettings {
  region: string;
  tenant: string;
  regionSettings: any;
}

export async function getAuthInfo(): Promise<{ accessToken: string }> {
  const authInfo = await <string><any>browser.executeScript('return localStorage.getItem(\'auth\');');
  if (!authInfo) { throw {error : 'No authorization details found in local storage.'};}
  return JSON.parse(authInfo);
}

export async function resetRegionSettings(customerName: string): Promise<void> {
  const httpService = new HttpService();
  const companySettingsUrl = "https://dev-services.trimbleplatform.ninja/companysettings";

  const authInfo = await getAuthInfo();
  httpService.headers['Authorization'] = `Bearer ${authInfo.accessToken}`;

  const customersInfo = await getCustomersInfo();

  const selectedCustomer = customersInfo.list.find(customer => {
    return customer.accountName === customerName;
  })
  if (!selectedCustomer) { throw {error : 'Customer details for ' + customerName + ' not found.'}; }

  const companySettings = await httpService.get<CompanySettings>(companySettingsUrl + '/companysettings/' + selectedCustomer.accountId);
  companySettings.region = '';
  companySettings.tenant = selectedCustomer.accountId;

  await httpService.post(companySettingsUrl + '/companysettings', companySettings)
}

export async function getCustomersInfo(): Promise<CustomerInfo> {
  const customerInfo = await <string><any>browser.executeScript('return localStorage.getItem(\'customer\');');
  if (!customerInfo) { throw {error : 'No customer details found in local storage.'}; }
  const customerInfoModel = <CustomerInfo>JSON.parse(customerInfo);
  return customerInfoModel;
}

export async function getEstimatesInfo(): Promise<Estimates> {
  const estimates = await <string><any>browser.executeScript('return window.localStorage.getItem(\'estimates\');');
  const estimatesModel = <Estimates>JSON.parse(estimates);
  return estimatesModel;
}

export async function getEstimateRegion(estimateName: string): Promise<string> {
  const estimatesInfo = await this.getEstimatesInfo();
  const requiredEstimate = estimatesInfo.estimateList.find(estimate => {
    return estimate.name === estimateName;
  })
  return requiredEstimate.region;
}

export async function getEstimateCurrency(estimateName: string): Promise<string> {
  const estimatesInfo = await this.getEstimatesInfo();
  const requiredEstimate = estimatesInfo.estimateList.find(estimate => {
    return estimate.name === estimateName;
  })
  return requiredEstimate.currency;
}

export async function getEstimateMesaurementUnit(estimateName: string): Promise<string> {
  const estimatesInfo = await this.getEstimatesInfo();
  const requiredEstimate = estimatesInfo.estimateList.find(estimate => {
    return estimate.name === estimateName;
  })
  return requiredEstimate.measurementSystem;
}

export async function getEstimateLaborUnit(estimateName: string): Promise<string> {
  const estimatesInfo = await this.getEstimatesInfo();
  const requiredEstimate = estimatesInfo.estimateList.find(estimate => {
    return estimate.name === estimateName;
  })
  return requiredEstimate.laborUnits;
}

export async function getEstimateStatus(estimateName: string): Promise<string> {
  const estimatesInfo = await this.getEstimatesInfo();
  const requiredEstimate = estimatesInfo.estimateList.find(estimate => {
    return estimate.name === estimateName;
  })
  return requiredEstimate.status;
}

export async function getCustomerSKU(customerName: string): Promise<string> {
  const customerInfo = await this.getCustomersInfo();
  const customerSKU = customerInfo.customer;
  return customerSKU.sku;
}

export async function getLicenseInfo(): Promise<Licenses> {
  const licenses = await <string><any>browser.executeScript('return window.localStorage.getItem(\'license\');');
  const licensesModel = <Licenses>JSON.parse(licenses);
  return licensesModel;
}

export async function getUKLicenseFlag(): Promise<boolean> {
  const licensesInfo = await this.getLicenseInfo();
  const requiredFlag = licensesInfo.featureData;
  return requiredFlag.TruEst_UKLicense;
}

export async function getMcaaLicenseFlag(): Promise<boolean> {
  const licensesInfo = await this.getLicenseInfo();
  const requiredFlag = licensesInfo.featureData;
  return requiredFlag.TruEst_MCAA_Labor;
}

export async function getContractManagementEnabledFlag(): Promise<boolean> {
  const customersInfo = await this.getCustomersInfo();
  const requiredFlag = customersInfo.companySettings.regionSettings.contractManagementEnabled;
  return requiredFlag;
}

