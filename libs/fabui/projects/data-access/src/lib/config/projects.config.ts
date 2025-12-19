import { Injectable } from '@angular/core';

@Injectable()
export class ProjectsDataAccessConfig {
  production!: boolean;
  projectsLogic_URI!: string;
}