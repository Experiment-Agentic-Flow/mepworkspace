import { BatchResponse } from './../../../../../orders/model/src/lib/models/common/batch-response.model';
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
