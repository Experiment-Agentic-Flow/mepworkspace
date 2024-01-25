import { JobsResponseDataItemRequestModel } from "./jobs-response-data-item-request.model";
import { JobsResponseDataItemResponseModel } from "./jobs-response-data-item-response.model";
import { JobsResponseAltItemModel } from "./jobs-response-alt-item.model";

export interface JobsResponseDataItemModel {
    id: string;
    priceRequestId: string;
    request: JobsResponseDataItemRequestModel;
    response: JobsResponseDataItemResponseModel;
    matchStatus: string;
    responseStatus: string;
    altItems: JobsResponseAltItemModel[];
}
