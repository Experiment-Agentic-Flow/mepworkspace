import { OrderStatusEnum } from "@hcworkspace/sxui/orders/model";

export interface OrderLineModel {
    id: string;
    isDeleted: boolean;
    orderId: string;
    quantity: number;
    phaseType: string;
    status: OrderStatusEnum
}
