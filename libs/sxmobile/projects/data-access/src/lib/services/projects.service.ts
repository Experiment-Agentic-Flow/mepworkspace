import { HttpClient } from '@angular/common/http';
import { Inject, Injectable } from '@angular/core';
import { Paginated, ProcurementProject } from "@hcworkspace/sxmobile/projects/model";
import { MOBILE_PROCUREMENT_BASE_URI } from "@hcworkspace/sxmobile/projects/tokens";

@Injectable({
    providedIn: 'root',
})
export class SxmobileProjectsService {
    constructor(@Inject(MOBILE_PROCUREMENT_BASE_URI) private baseUri: string, private httpClient: HttpClient) {
    }

    getAllProjects() {
        return this.httpClient.get<Paginated<ProcurementProject>>(`${this.baseUri}/projects`);
    }
}
