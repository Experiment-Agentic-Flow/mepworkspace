import { UserName } from './user-name.model';

export class Contractor {
  branch!: string;
  address!: string;
  contractorName!: string;
  user!: string;
  companyAddress!: string;
  status!: string;
  statusDate!: string;
  priceColumn!: string;
  requestedDate?: string;
  companyCode?: number;
  accountNumber?: number;
  contractorEmail?: string;
  contractorPhone?: string;
  phone?: string;
  companyName?: string;
  contactPerson?: string;
  supplierCompanyName?: string;
  users?: UserName[];
  relationshipId?: string;
  pricingEnabled?: boolean;
  orderingEnabled?: boolean;
}
