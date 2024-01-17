import { Inject, Injectable } from "@angular/core";
import { HttpClient } from "@angular/common/http";
import { Observable } from "rxjs";
import { Paginated } from "@hcworkspace/shared/content/distributor/management/model";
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

    getJobsByPriceRequestId(priceRequestId: string = '91024cad-5cdd-444e-a8b8-b834cf85ebec', skip: number = 0, take: number = 100): Observable<Paginated<JobsResponseModel>> {
        const url = `${this.pricingManagerBaseURI}/${defaultVersion}/jobs/request/${priceRequestId}?skip=${skip}&take=${take}`;
        return this.httpClient.get<Paginated<any>>(url);
    }
}
