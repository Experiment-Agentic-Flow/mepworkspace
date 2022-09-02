import { LicenseType } from "./license-type.enum";
import { Customer as CustomerBase } from "@hcworkspace/shared/mep-license/model";

export interface Customer extends CustomerBase {
  ebsAccountNumber: string,
  licenseType: LicenseType,
  feature?: string;
}
