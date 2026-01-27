export class GainsightUser {
  id!: string;
  email!: string;
  firstName!: string;
  lastName!: string;
  signUpDate!: number;
  plan!: string;
  subscriptionId!: string;
  RegionNameCustom!: string; 
  BrowserLanguage!: string;
  isElectricalUser!: boolean;// The field is not dependent on the industry anymore, might be retired/refactored in the future
  isMechanicalUser!: boolean; // The field is not dependent on the industry anymore, might be retired/refactored in the future
}
