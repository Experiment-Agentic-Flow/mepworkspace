import { Injectable, Inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, of } from 'rxjs';
import { CrudService } from '@hcworkspace/ecui/utils-common';
import { ProjectViewDto } from '../models/dto/project-view';
import { ProjectConfig } from '../config/project.config';

// TODO: UT
@Injectable({
  providedIn: 'root',
})
export class ProjectViewService extends CrudService {
  constructor(
    http: HttpClient,
    @Inject(ProjectConfig) public env: ProjectConfig
  ) {
    // It's defined in apps\ecui\src\environments\environment.ts, w/ real URI (like http://localhost:49792) or fake one (api/costlibraries).
    super(env.projectURI, 'projectviews', http);
  }

  getForProject(projectId: string): Observable<ProjectViewDto[]> {
    if (projectId) {
      return this.getRequest<ProjectViewDto[]>(`forproject/${projectId}`);
    } else {
      return of([]);
    }
  }
}
