export interface Report {
  distributorName: string;
  distributorId: string;
  tsDistributorId: number;
  integrationType: string;
  currentStage: string;
  totalActiveTime: number;
  totalHoldTime: number;
  totalElapsedTime: number;
  lastUpdateBy: string;
  isOnHold: boolean;
}
