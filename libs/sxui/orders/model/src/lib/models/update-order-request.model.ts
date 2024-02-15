import { CivicAddress } from "@hcworkspace/shared/user-interface/mep-civic-address";
import { ErpSync } from "./common/erp-sync.model";

export class UpdateOrderRequest {
  status: string;
  isEmailToSupplier: boolean;
  contactEmails: string[];
  requiredByDate: Date;
  shipping: CivicAddress;
  billing: CivicAddress;
  deliveryMethod: string;
  internalNotes: string;
  erpSync: ErpSync;
  supplierId: string;
  supplierName: string;
  isDigital: boolean;
}
