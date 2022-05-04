export interface Customer {
  // profile_trimbleId: string; // uuid
  // profile_id: string;
  // profile_status: string; //CanUseTeklaServices
  // person_id: string;
  // organization_id: string;
  // organization_name: string;
  id: string;
  name: string;
  ebsAccountNumber: string;
  licenseType: string;
}

export interface CustomerState {
  customer: Customer;
  list: Customer[]; // list of Customer
  customerId?: string;
  loaded: boolean; // has the Customer been loaded
  errorStatus?: number; // error status code
  deletedUserIndex: -1;
}
