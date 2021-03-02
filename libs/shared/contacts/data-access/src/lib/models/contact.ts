export interface Contact {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  company: string;
  addressLine1?: string;
  addressLine2?: string;
  city?: string;
  stateProvince?: string;
  postalCode?: string;
  country?: string;
}
