export class ContractorList {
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
  supplierCompanyName? : string;
  users?: username[];
}

export class username {
  userName!: string;
  notificationFlag!: boolean;
  attachmentFlag!: boolean;
}
