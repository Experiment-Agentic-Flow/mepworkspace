import { DeliveryAddresses } from './delivery-addresses.model';

export interface ProcurementProject {
  id: string;
  projectName: string;
  formattedAddress: string;
  createdAt: string;
  startDate: string;
  quickList?: [];
  formattedDeliveryAddresses?: string[];
  deliveryAddresses?: DeliveryAddresses[];
}
