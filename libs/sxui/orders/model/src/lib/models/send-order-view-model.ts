import { MantaEmailRequestModel } from "./manta-email-request.model";
import { OrderViewModel } from "./order-view.model";

export class SendOrderViewModel {
  order: OrderViewModel;
  emailRequest: MantaEmailRequestModel;
}
