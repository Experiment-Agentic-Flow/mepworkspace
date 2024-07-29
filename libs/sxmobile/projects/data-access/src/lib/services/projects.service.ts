import { HttpClient, HttpResponse } from '@angular/common/http';
import { Inject, Injectable } from '@angular/core';
import { Paginated, ProcurementProject } from "@hcworkspace/sxmobile/projects/model";
import { MOBILE_PROCUREMENT_BASE_URI } from "@hcworkspace/sxmobile/projects/tokens";
import { Observable } from "rxjs";

@Injectable({
    providedIn: 'root',
})
export class SxmobileProjectsService {
    constructor(@Inject(MOBILE_PROCUREMENT_BASE_URI) private baseUri: string, private httpClient: HttpClient) {
    }

    getProjects(pageNumber: number, pageSize: number): Observable<HttpResponse<Paginated<ProcurementProject>>> {
        const paramsObj: any = { PageNumber: pageNumber.toString(), PageSize: pageSize.toString() };
        const searchParams = new URLSearchParams(paramsObj);

        return this.httpClient.get<Paginated<ProcurementProject>>(`${this.baseUri}/projects?${searchParams.toString()}`, { observe: 'response' });
    }
}
