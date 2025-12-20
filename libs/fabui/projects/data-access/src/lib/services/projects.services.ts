import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from "@angular/core";
import { ProjectsDataAccessConfig } from "../config/projects.config";
import { Observable } from "rxjs";
import { Project } from "../../../../model/src/lib/models/project.model"; //add path to tsconfig

@Injectable({
    providedIn: 'root'
})
export class ProjectsService {

  private readonly httpClient = inject(HttpClient);
  private readonly env = inject(ProjectsDataAccessConfig);


  // implement, this is just an example...
  getProjects(page: number = 1, pageSize: number = 100): Observable<Project[]> {
    const url = `${this.env.apiUrl}/projects?page=${page}&pageSize=${pageSize}`;
    return this.httpClient.get<Project[]>(url);
  }


  //... add all CRUD methods: createProject, deleteProject, etc...

}