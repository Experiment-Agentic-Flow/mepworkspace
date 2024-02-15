import { DistributorUserResponseModel } from './distributor-user-response.model';

export class DistributorContactModel {
  attachAnalysisToNotification: boolean;
  notifyOfRequests: boolean;
  distributorUser: DistributorUserResponseModel;
  id: string;
}
