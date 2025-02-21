import { Injectable } from '@angular/core';

@Injectable()
export class ProjectsConfig {
  connectURI: string;
  connectLicensesURI: string;
  extendedProjectsURI?: string;
}
