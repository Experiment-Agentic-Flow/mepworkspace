export class GainsightUser {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  signUpDate: number;
  plan: string;
  subscriptionId: string;
  RegionNameCustom: string;
  BrowserLanguage: string;
  isElectricalUser: boolean = true; // The field is not dependent on the industry anymore, might be retired/refactored in the future
  isMechanicalUser: boolean = true; // The field is not dependent on the industry anymore, might be retired/refactored in the future
}

export class ElectricalDomainGainSightUser extends GainsightUser {
  clientAppName: string;
  clientAppVersion: string;
}
