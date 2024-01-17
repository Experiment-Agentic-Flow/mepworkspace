import { DistributorUserResponseModel } from './distributor-user-response.model';

export class DistributorUserModel {
  userName!: string;
  notificationFlag!: boolean;
  attachmentFlag!: boolean;
  id!: number;
  imageSrc!: string
  distributorUser?: DistributorUserResponseModel
}
