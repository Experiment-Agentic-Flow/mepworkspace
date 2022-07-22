import { LicenseType } from './license-type.enum';
import { License as LicenseBase }  from '@hcworkspace/shared/mep-license/model'
export interface License extends LicenseBase {
  licenseType: LicenseType;
}
