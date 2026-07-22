import { AddressResponse } from './address-response.model';

export class ContractorResponse {
  id: string;
  name: string;
  phone: string;
  address: AddressResponse;
}
