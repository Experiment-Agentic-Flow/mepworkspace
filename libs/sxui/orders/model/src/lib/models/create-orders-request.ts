import { CreateOrderLineViewModel } from "./create-order-line-view.model";

export interface CreateOrdersRequest {
    projectId: string;
    projectName: string;
    bomId: string;
    bomName: string;
    items: CreateOrderLineViewModel[]
}