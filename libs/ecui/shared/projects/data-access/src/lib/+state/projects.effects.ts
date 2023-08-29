import { Injectable } from '@angular/core';
import { createEffect, Actions, ofType } from '@ngrx/effects';
import { fetch, pessimisticUpdate } from '@ngrx/router-store/data-persistence';

import {
  LoadProjects,
  ProjectsLoaded,
  ProjectsLoadError,
  ProjectsActionTypes,
  ProjectTypesLoaded,
  LoadProjectTypes,
  ProjectTypesLoadError,
  LoadConnectLicenses,
  ConnectLicensesLoaded,
  ProjectCreated,
  CreateProjectError,
  CreateProject,
  GetProjectDetails,
  GotProjectDetails,
  GetProjectDetailsError,
  UpdateItemDescription,
  ItemDescriptionUpdated,
  UpdateItemDescriptionError,
  UpdateProject,
  ProjectUpdated,
  ProjectUpdateError,
  GetFolderItems,
  GotFolderItems,
} from './projects.actions';
import { ProjectService } from '../services/project.service';
import { map, mergeMap } from 'rxjs/operators';
import { ProjectTypeService } from '../services/project-type.service';
import { ProjectDto } from '../models/dto/project';

@Injectable()
export class ProjectsEffects {
  loadProjects$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ProjectsActionTypes.LoadProjects),
      fetch({
        run: (action: LoadProjects) => {
          // Your custom REST 'load' logic goes here. For now just return an empty list...
          return this.projectService.getAllProjects().pipe(
            map((data) => {
              return new ProjectsLoaded(data);
            })
          );
        },
        onError: (action: LoadProjects, error) => {
          console.error('Error', error);
          return new ProjectsLoadError(error);
        },
      })
    )
  );

  loadProjectTypes$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ProjectsActionTypes.LoadProjectTypes),
      fetch({
        run: (action: LoadProjectTypes) => {
          // Your custom REST 'load' logic goes here. For now just return an empty list...
          return this.projectTypeService.getAllProjectTypes().pipe(
            map((data) => {
              return new ProjectTypesLoaded(data);
            })
          );
        },
        onError: (action: LoadProjectTypes, error) => {
          console.error('Error', error);
          return new ProjectTypesLoadError(error);
        },
      })
    )
  );

  loadConnectLicenses$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ProjectsActionTypes.LoadConnectLicenses),
      fetch({
        run: (action: LoadConnectLicenses) => {
          return this.projectService.getConnectLicenses().pipe(
            map((data) => {
              return new ConnectLicensesLoaded(data);
            })
          );
        },
      })
    )
  );

  getProjectDetails$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ProjectsActionTypes.GetProjectDetails),
      fetch({
        run: (action: GetProjectDetails) => {
          return this.projectService.getDetails(action.payload).pipe(
            map((data) => {
              return new GotProjectDetails(data);
            })
          );
        },
        onError: (action: GetProjectDetails, error) => {
          console.error('Error', error);
          return new GetProjectDetailsError(error);
        },
      })
    )
  );

  getFolderItems$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ProjectsActionTypes.GetFolderItems),
      fetch({
        run: (action: GetFolderItems) => {
          return this.projectService.getFolderItems(action.projectId, action.itemId).pipe(
            map((data) => {
              return new GotFolderItems(data);
            })
          );
        },
      })
    )
  );

  getUpdatedItem$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ProjectsActionTypes.UpdateItemDescription),
      fetch({
        run: (action: UpdateItemDescription) => {
          return this.projectService
            .updateItemDesc(
              action.payload.projectId,
              action.payload.connectId,
              action.payload.value,
              action.payload.itemType
            )
            .pipe(
              map((data) => {
                return new ItemDescriptionUpdated(data);
              })
            );
        },
        onError: (action: UpdateItemDescription, error) => {
          console.error('Error', error);
          return new UpdateItemDescriptionError(error);
        },
      })
    )
  );

  createProject$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ProjectsActionTypes.CreateProject),
      fetch({
        run: (action: CreateProject) => {
          return this.projectService.create(action.payload).pipe(
            map((data) => {
              return new ProjectCreated(data);
            })
          );
        },

        onError: (action: CreateProject, error) => {
          console.error('Error', error);
          return new CreateProjectError(error);
        },
      })
    )
  );

  updateProject$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ProjectsActionTypes.UpdateProject),
      pessimisticUpdate({
        run: (action: UpdateProject) => {
          return this.projectService
            .update<ProjectDto>(action.id, action.patch)
            .pipe(mergeMap((data) => [new ProjectUpdated(data)]));
        },
        onError: (action: UpdateProject, error) => {
          console.error('Error project', error);
          return new ProjectUpdateError(error);
        },
      })
    )
  );

  constructor(
    private actions$: Actions,
    private projectService: ProjectService,
    private projectTypeService: ProjectTypeService
  ) {}
}
