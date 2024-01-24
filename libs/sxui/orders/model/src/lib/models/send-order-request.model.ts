import { OrderEmailRequestModel } from "./order-email-request.model";
import { OrderLineResponse } from "./order-line-response.model";
import { ErpSync } from "./common/erp-sync.model";

export interface SendOrderRequest {
  projectId: string;
  projectName: string;
  bomId: string;
  bomName: string;
  items: OrderLineResponse[];
  erpSync: ErpSync;
  applicationName: string;
  phaseType: string;
  isDigital: boolean;
  emailRequest: OrderEmailRequestModel;
}
