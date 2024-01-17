import { AltItem } from "@hcworkspace/sxui/job-analysis/model";
import { JobsResponseDataItemRequestModel } from "./jobs-response-data-item-request.model";
import { JobsResponseDataItemResponseModel } from "./jobs-response-data-item-response.model";

export interface JobsResponseDataItemModel {
    id: string;
    priceRequestId: string;
    request: JobsResponseDataItemRequestModel;
    response: JobsResponseDataItemResponseModel;
    matchStatus: string;
    responseStatus: string;
    altItems: AltItem[];
}
