import { CivicAddress } from "./common/civic-address.model";
import { ErpSync } from "./common/erp-sync.model";

export class UpdateOrderRequest {
  status: string;
  isEmailToSupplier: boolean;
  contactEmails: string[];
  requiredByDate: string;
  shipping: CivicAddress;
  billing: CivicAddress;
  internalNotes: string;
  erpSync: ErpSync;
}
