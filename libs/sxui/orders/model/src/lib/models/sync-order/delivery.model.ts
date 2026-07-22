import { CivicAddress } from '@hcworkspace/shared/user-interface/mep-civic-address';

export class Delivery {
  method: string;
  shipTo: CivicAddress;
  dueDate: string;
  specialInstructions: string;
}
