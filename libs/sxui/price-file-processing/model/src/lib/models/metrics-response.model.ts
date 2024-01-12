export interface MetricsResponseModel {
  id: string;
  fileName: string;
  priceFileId: string;
  priceColumnName: string;
  distributorId: string;
  dateProcessed: string;
  status: string;
  totalErrors: number;
  totalItems: number;
  percentageErrors: number;
  hasPriceAlerts: boolean;
}
