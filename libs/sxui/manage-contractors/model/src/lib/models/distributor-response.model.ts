import { AddressResponse } from './address-response.model';

export class DistributorResponse {

  id: string;
  name: string;
  branchName: string;
  phone: string;
  address: AddressResponse;

}
