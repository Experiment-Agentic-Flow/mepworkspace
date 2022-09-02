import { Action } from '@ngrx/store';
import { ProjectDto, UpdateItemDesc } from '../models/dto/project';
import { ProjectTypeDto } from '../models/dto/project-type';
import { FolderItems } from '../models/dto/folder-items';
import { JsonPatch } from '@hcworkspace/ecui/twine-persist';

export enum ProjectsActionTypes {
  LoadProjects = '[Projects] Load Projects',
  ProjectsLoaded = '[Projects] Projects Loaded',
  ProjectsLoadError = '[Projects] Projects Load Error',
  LoadProjectTypes = '[Projects]Load Project Types',
  ProjectTypesLoaded = '[Projects] Project Types Loaded',
  ProjectTypesLoadError = '[Projects] Project Types Load Error',
  LoadConnectLicenses = '[Projects]Load Connect Licenses',
  ConnectLicensesLoaded = '[Projects] Connect Licenses Loaded',
  CreateProject = '[Projects] Create Project',
  ProjectCreated = '[Projects] Project Created',
  CreateProjectError = '[Projects] Create Project Error',
  ClearProject = '[Projects] Clear Project',
  UpdateProject = '[Projects] Update ProjectType',
  ProjectUpdated = '[Projects] Project Updated',
  ProjectUpdateError = '[Projects] Project Update Error',
  SelectProject = '[Projects] Select Project',
  GetProjectDetails = '[Projects] Get Project Details',
  GotProjectDetails = '[Projects] Got Project Details',
  GetProjectDetailsError = '[Projects] Get Project Details Error',
  UpdateItemDescription = '[Projects] Update Item Description',
  ItemDescriptionUpdated = '[Projects] Item Description Updated',
  UpdateItemDescriptionError = '[Projects] Update Item Description Error',
  GetFolderItems = '[Projects] Get Folder Items',
  GotFolderItems = '[Projects] Got Folder Items'
}

export class LoadProjects implements Action {
  readonly type = ProjectsActionTypes.LoadProjects;
}

export class ProjectsLoadError implements Action {
  readonly type = ProjectsActionTypes.ProjectsLoadError;
  constructor(public payload: any) {}
}

export class ProjectsLoaded implements Action {
  readonly type = ProjectsActionTypes.ProjectsLoaded;
  constructor(public payload: ProjectDto[]) {}
}

export class LoadProjectTypes implements Action {
  readonly type = ProjectsActionTypes.LoadProjectTypes;
}

export class ProjectTypesLoadError implements Action {
  readonly type = ProjectsActionTypes.ProjectTypesLoadError;
  constructor(public payload: any) {}
}

export class ProjectTypesLoaded implements Action {
  readonly type = ProjectsActionTypes.ProjectTypesLoaded;
  constructor(public payload: ProjectTypeDto[]) {}
}

export class LoadConnectLicenses implements Action {
  readonly type = ProjectsActionTypes.LoadConnectLicenses;
}

export class ConnectLicensesLoaded implements Action {
  readonly type = ProjectsActionTypes.ConnectLicensesLoaded;
  constructor(public payload: any[]) {}
}

export class CreateProject implements Action {
  readonly type = ProjectsActionTypes.CreateProject;
  constructor(public payload: FormData) {}
}

export class ProjectCreated implements Action {
  readonly type = ProjectsActionTypes.ProjectCreated;
  constructor(public payload: ProjectDto) {}
}

export class CreateProjectError implements Action {
  readonly type = ProjectsActionTypes.CreateProjectError;
  constructor(public payload: any) {}
}

export class ClearProject implements Action {
  readonly type = ProjectsActionTypes.ClearProject;
  constructor() {}
}
export class UpdateProject implements Action {
  readonly type = ProjectsActionTypes.UpdateProject;
  constructor(public id: string, public patch: JsonPatch) {}
}
export class ProjectUpdateError implements Action {
  readonly type = ProjectsActionTypes.ProjectUpdateError;
  constructor(public payload: any) {}
}

export class ProjectUpdated implements Action {
  readonly type = ProjectsActionTypes.ProjectUpdated;
  constructor(public payload: ProjectDto) {}
}

export class SelectProject implements Action {
  readonly type = ProjectsActionTypes.SelectProject;
  constructor(public payload: string) {}
}

export class GetProjectDetails implements Action {
  readonly type = ProjectsActionTypes.GetProjectDetails;
  constructor(public payload: string) {}
}

export class GotProjectDetails implements Action {
  readonly type = ProjectsActionTypes.GotProjectDetails;
  constructor(public payload: any) {}
}

export class GetProjectDetailsError implements Action {
  readonly type = ProjectsActionTypes.GetProjectDetailsError;
  constructor(public payload: any) {}
}

export class GetFolderItems implements Action {
  readonly type = ProjectsActionTypes.GetFolderItems;
  constructor(public projectId: string, public itemId: string) {}
}

export class GotFolderItems implements Action {
  readonly type = ProjectsActionTypes.GotFolderItems;
  constructor(public payload: FolderItems) {}
}

export class UpdateItemDescription implements Action {
  readonly type = ProjectsActionTypes.UpdateItemDescription;
  constructor(public payload: UpdateItemDesc) {}
}

export class ItemDescriptionUpdated implements Action {
  readonly type = ProjectsActionTypes.ItemDescriptionUpdated;
  constructor(public payload: any) {}
}

export class UpdateItemDescriptionError implements Action {
  readonly type = ProjectsActionTypes.UpdateItemDescriptionError;
  constructor(public payload: any) {}
}

export type ProjectsAction =
  | LoadProjects
  | ProjectsLoaded
  | ProjectsLoadError
  | LoadProjectTypes
  | ProjectTypesLoaded
  | ProjectTypesLoadError
  | LoadConnectLicenses
  | ConnectLicensesLoaded
  | CreateProject
  | ProjectCreated
  | UpdateProject
  | ProjectUpdated
  | ProjectUpdateError
  | CreateProjectError
  | ClearProject
  | SelectProject
  | GetProjectDetails
  | GotProjectDetails
  | GetProjectDetailsError
  | UpdateItemDescription
  | ItemDescriptionUpdated
  | UpdateItemDescriptionError
  | GetFolderItems
  | GotFolderItems;

export const fromProjectsActions = {
  LoadProjects,
  ProjectsLoaded,
  ProjectsLoadError,
  LoadProjectTypes,
  ProjectTypesLoaded,
  ProjectTypesLoadError,
  CreateProject,
  ProjectCreated,
  UpdateProject,
  ProjectUpdated,
  ProjectUpdateError,
  CreateProjectError,
  ClearProject,
  SelectProject,
  GetProjectDetails,
  GotProjectDetails,
  UpdateItemDescription,
  ItemDescriptionUpdated,
  UpdateItemDescriptionError,
  GetFolderItems,
  GotFolderItems
};
