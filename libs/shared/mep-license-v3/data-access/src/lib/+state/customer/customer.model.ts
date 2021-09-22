import { LicenseType } from '../license/license-type.enum';

export interface Customer {
  id: string,
  name: string,
  ebsAccountNumber: string,
  licenseType: LicenseType
}
