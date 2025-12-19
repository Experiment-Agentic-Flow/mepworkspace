import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from "@angular/core";
import { ProjectsDataAccessConfig } from "../config/projects.config";

@Injectable({
    providedIn: 'root'
})
export class ProjectsService {

    private readonly httpClient = inject(HttpClient);
    private readonly env = inject(ProjectsDataAccessConfig);



	

}
