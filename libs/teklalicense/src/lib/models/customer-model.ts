export interface Customer {
  Profile_trimbleId: string; // uuid
	Profile_id: string;
  Profile_status: string; //CanUseTeklaServices
  Organization_id: string;
  Organization_name: string;
}

export interface CustomerState {
  list: Customer[]; // list of Customer
  selectedId?: string; // which Customer record has been selected
  loaded: boolean; // has the Customer list been loaded
  error?: any; // last none error (if any)
  deletedUserIndex: -1;
 // companySettings: CompanySettings;
  customer: Customer;
 // isCompanySettingsPending : boolean
}
