export interface Customer {
  profile_trimbleId: string; // uuid
  profile_id: string;
  profile_status: string; //CanUseTeklaServices
  person_id: string;
  organization_id: string;
  organization_name: string;
}

export interface CustomerState {
  customer: Customer;
  list: Customer[]; // list of Customer
  selectedId?: string; // which Customer record has been selected
  loaded: boolean; // has the Customer list been loaded
  error?: any; // last none error (if any)
  deletedUserIndex: -1;
}
