import { LicenseType } from './license-type.enum';
export interface License {
  licenseType: LicenseType;
  deviceId: string;
  accountId: string;
  coreFeature: string;
}
