import { Project } from '@hcworkspace/fabui/projects/models';

export function findProjectById(projects: Project[], id: string): Project | undefined {
  return projects.find((p) => p.id === id);
}
