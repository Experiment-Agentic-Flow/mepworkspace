import { Injectable, Inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { ProjectTypeDto } from '../models/dto/project-type';
import { ProjectConfig } from '../config/project.config';
import { CrudService } from '@hcworkspace/ecui/utils-common';

// TODO: UT
@Injectable({
  providedIn: 'root',
})
export class ProjectTypeService extends CrudService {
  constructor(
    http: HttpClient,
    @Inject(ProjectConfig) public env: ProjectConfig
  ) {
    // It's defined in apps\ecui\src\environments\environment.ts, w/ real URI (like http://localhost:49792) or fake one (api/costlibraries).
    super(env.projectURI, 'projecttypes', http);
  }

  getAllProjectTypes(): Observable<ProjectTypeDto[]> {
    return this.get<ProjectTypeDto[]>();
  }
}
