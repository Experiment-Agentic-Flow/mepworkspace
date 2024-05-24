import { Inject, Injectable } from "@angular/core";
import { Observable } from "rxjs";
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { ControlPanelDataAccessConfig } from "../config/controlpanel.config";
import { Project, ProjectCalculation } from "../models/project.models";
@Injectable({
    providedIn: 'root'
})
export class ViewProjectService {

    constructor(private httpClient: HttpClient, @Inject(ControlPanelDataAccessConfig) private env: ControlPanelDataAccessConfig) { }

    getProject(projectId: string): Observable<Project> {
        let url = `${this.env.viewProject_URI}/ViewCreatedProjects/${projectId}`;
        return this.httpClient.get<Project>(url);
    }

    getMyProjects(): Observable<string[]> {
        let url = `${this.env.viewProject_URI}/GetMyProjects`;
        return this.httpClient.get<string[]>(url);
    }
    
    getProjectCalculations(projectId: string): Observable<ProjectCalculation> {
        let url = `${this.env.viewProject_URI}/ViewProjectCalculations/${projectId}`;
        return this.httpClient.get<ProjectCalculation>(url);
    }
}