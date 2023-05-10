import { UpdateOrderLineView } from "./update-order-line-view.model";

export class UpdateOrderLinesRequest {
  orderId: string;
  items: UpdateOrderLineView[];
}
