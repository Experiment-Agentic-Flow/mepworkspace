export interface DistributorContactCreateRequestModel {
  relationshipId: string;
  distributorUserId: string;
  notifyOfRequests: boolean;
  attachAnalysisToNotification: boolean;
}
