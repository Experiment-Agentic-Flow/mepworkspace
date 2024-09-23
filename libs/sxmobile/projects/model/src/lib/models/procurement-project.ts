export interface ProcurementProject {
  id: string;
  projectName: string;
  managerName: string;
  formattedAddress: string;
  createdAt: string;
  startDate: string;
  quickList?: [];
  formattedDeliveryAddresses?: string[];
}
