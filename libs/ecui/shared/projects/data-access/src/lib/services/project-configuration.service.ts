import { Injectable, Inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { ProjectConfig } from '../config/project.config';
import { CrudService } from '@hcworkspace/ecui/twine-persist';

// TODO: UT
@Injectable({
  providedIn: 'root'
})
export class ProjectConfigurationService extends CrudService {
  constructor(http: HttpClient, @Inject(ProjectConfig) public env: ProjectConfig) {
    // It's defined in twineui\src\assets\environment.*.js, w/ real URI (like http://localhost:49792) or fake one (api/costlibraries).
    super(env.projectURI, 'projectconfigurations', http);
  }
}
