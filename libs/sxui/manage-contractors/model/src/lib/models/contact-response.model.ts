import { ContractorResponse } from "./contractor-response.model";

export class ContactResponse {
  userId: string;
  name: string;
  contractor: ContractorResponse;
  email:string;
}

export class ContactResponseItem{
    identifier: string;
    item: ContactResponse;
}
