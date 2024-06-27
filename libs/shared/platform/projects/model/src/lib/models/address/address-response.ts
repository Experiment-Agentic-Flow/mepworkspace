export class AddressResponse {
  address: AddressFields;
  addressId?: string;
}

export class AddressFields {
  address1: string;
  address2?: string;
  city: string;
  stateProvince: string;
  country: string;
  postalCode: string;
}
