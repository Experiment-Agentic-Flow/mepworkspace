import { DistributorUserResponseModel } from './distributor-user-response.model';

export class DistributorContactModel {
  userName!: string;
  notificationFlag!: boolean;
  attachmentFlag!: boolean;
  id!: number;
  imageSrc!: string
  distributorUser?: DistributorUserResponseModel
}
