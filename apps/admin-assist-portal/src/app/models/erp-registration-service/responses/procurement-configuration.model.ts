export interface ProcurementConfiguration {
  defaultItemCode: string;
  procurementErpCode: string;
  communicationMethod: string;
  pollingInterval: number;
  procurementEnabled: boolean;
  trimbleApplicationId: string;
  allowedContractorIds: Array<string>;
}