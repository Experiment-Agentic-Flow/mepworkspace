import { Inject, Injectable } from "@angular/core";
import { HttpClient } from "@angular/common/http";
import { Observable } from "rxjs";
import { PRICING_MANAGER_BASE_URI } from "@hcworkspace/shared/content/distributor/pricing/tokens";
import { JobsResponseModel } from "@hcworkspace/sxui/job-analysis/model";

const defaultVersion = 'v1';

@Injectable({
    providedIn: 'root'
})
export class JobsService {

    constructor(private httpClient: HttpClient,
                @Inject(PRICING_MANAGER_BASE_URI) private pricingManagerBaseURI: string) {
    }

    getJobsByPriceRequestId(priceRequestId: string, skip: number = 0, take: number = 100): Observable<JobsResponseModel> {
        const url = `${this.pricingManagerBaseURI}/${defaultVersion}/jobs/request/${priceRequestId}?skip=${skip}&take=${take}&requireTotalCount=true`;
        return this.httpClient.get<JobsResponseModel>(url);
    }
}
