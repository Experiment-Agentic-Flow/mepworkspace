import { LicenseType } from './license-type.enum';

export interface Customer {
  accountId: string;
  accountName: string;
  expiration: string;
  featureOrSku: string;
  uuid: string;
  ebsAccountNumber?: string;
  licenseType?: LicenseType;
}
