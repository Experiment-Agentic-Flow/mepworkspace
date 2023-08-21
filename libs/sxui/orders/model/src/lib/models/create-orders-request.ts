import { CreateOrderLineViewModel } from "./create-order-line-view.model";
import { ErpSync } from "./common/erp-sync.model";

export interface CreateOrdersRequest {
    projectId: string;
    projectName: string;
    bomId: string;
    bomName: string;
    items: CreateOrderLineViewModel[]
    erpSync: ErpSync,
    applicationName: string,
    phaseType: string
}
