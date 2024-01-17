import { DistributorUserResponseModel } from './distributor-user-response.model';

export class DistributorContactModel {
  attachAnalysisToNotification: string;
  notifyOfRequests: string;
  distributorUser: DistributorUserResponseModel;
  id: string;
}
