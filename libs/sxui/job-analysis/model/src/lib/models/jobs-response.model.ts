import { JobsResponseDataItemModel } from "./jobs-response-data-item.model";

export interface JobsResponseModel {
    data: JobsResponseDataItemModel[];
    groupCount: number;
    summary: string;
    totalCount: number;
}
