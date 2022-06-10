import { CreateOrderViewModel } from "./create-order-view-model";

export interface CreateOrdersRequest {
    projectId: string;
    projectName: string;
    bomId: string;
    bomName: string;
    items: CreateOrderViewModel[]
}