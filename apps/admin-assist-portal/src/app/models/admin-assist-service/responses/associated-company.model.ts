import { CompanyBase } from "./company-base.model";
import { DistributorProfile } from "./distributor-profile.model";

export interface AssociatedCompany extends CompanyBase { 
  distributorProfile: DistributorProfile;
}