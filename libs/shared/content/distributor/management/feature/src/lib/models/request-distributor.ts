import { Country } from './country.enum';

export class RequestDistributor {
  // Company Info
  companyName: string;
  branch: string;
  address: string;
  city: string;
  state: string;
  zipCode: string;
  country: Country;

  // Supplier Contact Info
  supplierContactFirstName: string;
  supplierContactLastName: string;
  supplierContactPhone: string;
  supplierContactExt: string;
  supplierContactEmail: string;

  // My Contact Info
  myFirstName: string;
  myLastName: string;
  myPhone: string;
  myExt: string;
  myEmail: string;
}
