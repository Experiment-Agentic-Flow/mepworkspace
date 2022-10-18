import { LicenseType } from './license-type.enum';

export interface Feature {
  coreFeature: string;
  licenseType: LicenseType;
}
