import { Injectable } from "@angular/core";
import { HttpClient } from "@angular/common/http";

import { Observable } from "rxjs";
import { Paginated } from "@hcworkspace/shared/content/distributor/management/model";
import { MetricsResponseModel } from "@hcworkspace/sxui/price-file-processing/model";
import {
    DistributorFilesConfig
} from "../../../../../manage-contractors/data-access/src/lib/config/distributor-files.config";


const defaultVersion = 'v1';

@Injectable({
    providedIn: 'root'
})
export class DistributorFilesService {
    constructor(private httpClient: HttpClient, private config: DistributorFilesConfig) {
    }

    getMetrics(pageNumber: number, pageSize: number): Observable<Paginated<MetricsResponseModel>> {
        const paramsObj = { PageNumber: pageNumber.toString(), PageSize: pageSize.toString() };
        const searchParams = new URLSearchParams(paramsObj);

        const url = `${this.config.distributorFilesURI}/${defaultVersion}/pricefiles/metrics?${searchParams.toString()}`;
        return this.httpClient.get<Paginated<MetricsResponseModel>>(url);
    }
}
