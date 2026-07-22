import { AssociatedCompany } from './associated-company.model';
import { CompanyBase } from './company-base.model';
import { DistributorProfile } from './distributor-profile.model';
import { User } from './user.model';

export interface CompanyDetail extends CompanyBase {
  externalCompanyId: string;
  companyWebsiteUrl: string;
  companyLogoUrl: string;
  cmsAccountCode: string;
  fchPartyId: string;
  fchLocationId: string;
  notes: string;
  companyStatusDateTimeUtc: string;
  createdDateTimeUtc: string;
  users: Array<User>;
  associatedCompanies: Array<AssociatedCompany>;
  distributorProfile: DistributorProfile;
  pricingSource?: string;
  effectiveDirectConnectFields?: DistributorProfile;
}
