import { OrderEmailRequestModel } from "./order-email-request.model";

export interface SendOrderRequest {
  isDigital: boolean;
  emailRequest: OrderEmailRequestModel;
}
