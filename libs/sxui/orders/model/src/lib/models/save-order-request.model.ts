import { OrderLineViewModel } from "./order-line-view.model";
import { OrderViewModel } from "./order-view.model";

export interface SaveOrderRequest {
  order: OrderViewModel;
  orderLines: OrderLineViewModel[];
}
