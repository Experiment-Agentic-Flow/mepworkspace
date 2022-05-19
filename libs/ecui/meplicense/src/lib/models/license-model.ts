export interface License {
  accountId: string;
  accountName: string;
  id: string;
  features:string[];
  uuid: string;
  mepLicenseExpiry?: Date;
}

export interface LicensePayload {
  accountId:string;
  coreFeature: string;
  deviceId: string;
  licenseType: string;
}
