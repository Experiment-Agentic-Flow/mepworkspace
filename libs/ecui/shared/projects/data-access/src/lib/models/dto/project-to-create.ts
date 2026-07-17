import { ProjectDto } from './project';

export class ProjectToCreate extends ProjectDto {
  pickedConnectProjectId: string;
  mappedFolderNames: { [name: string]: string };
}
