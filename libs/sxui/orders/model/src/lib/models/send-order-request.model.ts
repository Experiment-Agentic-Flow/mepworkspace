import { OrderEmailRequestModel } from "./order-email-request.model";
import { OrderLineResponse } from "./order-line-response.model";
import { OrderResponse } from "./order-response.model";

export interface SendOrderRequest {
  order: OrderResponse;
  orderLines: OrderLineResponse[];
  emailRequest: OrderEmailRequestModel;
}
