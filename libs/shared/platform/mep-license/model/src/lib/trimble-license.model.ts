import { LicenseType } from '@hcworkspace/shared/platform/mep-license/model';
export interface TrimbleLicense {
  id: string;
  productSku: string;
  features: string[];
  accountId: string;
  uuid: string;
  expires: Date;
  accountName?: string;
  licenseType?: LicenseType;
}
