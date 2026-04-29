import { ProjectResponse } from './project-response';

export interface Project extends ProjectResponse {
  currentUserRole: string;
}
