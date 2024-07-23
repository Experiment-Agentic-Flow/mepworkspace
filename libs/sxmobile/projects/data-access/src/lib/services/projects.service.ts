import { HttpClient } from '@angular/common/http';
import { Inject, Injectable } from '@angular/core';
import { ProjectsConfig } from "../config/projectsConfig";
import { Paginated, ProcurementProject } from "@hcworkspace/sxmobile/projects/model";

@Injectable({
    providedIn: 'root',
})
export class SxmobileProjectsService {
    constructor(@Inject(ProjectsConfig) private projectConfig: ProjectsConfig, private httpClient: HttpClient) {
    }

    getAllProjects() {
        return this.httpClient.get<Paginated<ProcurementProject>>(`${this.projectConfig.mobileProcurementURI}/projects`);
    }
}
