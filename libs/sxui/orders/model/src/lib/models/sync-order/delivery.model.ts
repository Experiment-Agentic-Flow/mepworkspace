import { CivicAddress } from "./civic-address.model";

export class Delivery {
  method: string;
  shipTo: CivicAddress;
  dueDate: string;
  specialInstructions: string;
}
