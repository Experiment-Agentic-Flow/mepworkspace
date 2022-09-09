import { MantaEmailRequestModel } from "./manta-email-request.model";
import { OrderLineViewModel } from "./order-line-view.model";
import { OrderViewModel } from "./order-view.model";

export interface SendOrderRequest {
  order: OrderViewModel;
  orderLines: OrderLineViewModel[];
  emailRequest: MantaEmailRequestModel;
}
