import { LicenseType } from "./license-type.enum";

export interface Customer {
  id: string,
  name: string,
  ebsAccountNumber: string,
  licenseType: LicenseType,
  sku: string
  feature?: string;
}
