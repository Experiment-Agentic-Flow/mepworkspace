import { Billing } from "./billing.model";
import { Cost } from "./cost.model";
import { CreatedBy } from "./created-by.model";
import { Delivery } from "./delivery.model";
import { Distributor } from "./distributor.model";
import { Project } from "./project.model";
import { PurchaseOrderItem } from "./purchase-order-item.model";

export class SyncOrder {
  number: string;
  orderDate: string;
  orderStatus: string;
  glCode: string;
  cost: Cost;
  createdBy: CreatedBy;
  project: Project;
  distributor: Distributor;
  billing: Billing;
  delivery: Delivery;
  items: PurchaseOrderItem[];
}
