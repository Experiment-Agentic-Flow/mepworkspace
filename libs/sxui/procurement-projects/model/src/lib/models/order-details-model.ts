import { Contact } from '@hcworkspace/data-models/estimate-models';

export interface OrderDetailsModel {
  orderStatus: string;
  projectName: string;
  bomName: string;
  purchaseOrder: string;
  supplier: string;
  account: string;
  emailOrderToSupplier: boolean;
  contactEmail: string[];
  requiredDate: Date;
  shippingAddress: string;
  billingAddress: string;
  internalNotes: string;
}
