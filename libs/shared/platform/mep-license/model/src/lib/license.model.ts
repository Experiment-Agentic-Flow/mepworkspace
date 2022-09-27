import { LicenseType } from './license-type.enum';

export interface License {
  userId: string;
  email: string;
  customerId: string;
  feature: string;
  licenseType?: LicenseType;
}
