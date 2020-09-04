export const CUSTOMER_FEATURE_KEY = 'customer';

export interface Customer {
	accountId: string;
	accountName: string;
	expiration: string;
	licenseState: number;
	sku: string;
	uuid: string;
}

export interface CustomerState {
  list: Customer[]; // list of Customer; analogous to a sql normalized table
  selectedId?: string; // which Customer record has been selected
  loaded: boolean; // has the Customer list been loaded
  error?: any; // last none error (if any)
  deletedUserIndex: -1;
  customer: Customer;
  showCustomerSelection: boolean;
}
