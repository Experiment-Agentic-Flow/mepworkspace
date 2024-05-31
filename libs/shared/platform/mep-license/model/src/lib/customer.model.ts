import { LicenseType } from './license-type.enum';

export interface Customer {
  accountId: string;
  accountName: string;
  expiration: string;
  sku: string;
  uuid: string;
  productName: string;
  ebsAccountNumber?: string;
  licenseType?: LicenseType;
  feature?: string;
}
