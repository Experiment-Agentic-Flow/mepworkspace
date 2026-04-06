import { Injectable } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ProjectsApi } from '@hcworkspace/shared/platform/projects/api';
import {
  ConnectFileVersion,
  FileProcessingStatus,
  ValidFileProcessingFormats,
} from '@hcworkspace/shared/platform/projects/model';
import { Store } from '@ngrx/store';
import { Observable } from 'rxjs';
import * as ProjectsActions from '../+state/projects.actions';
import { ProjectsFacade } from '../+state/projects.facade';
import { projectsQuery } from '../+state/projects.selectors';
import { ProjectsService } from '../services/projects.service';

/**
 * `ProjectsApiService`
 * Implements the ProjectsApi interface that provides access to projects related state and operations
 *
 * IMPORTANT: This class is responsible for satisfying the ProjectsApi. It is not intended to be used directly.
 * Consumers should instead inject the ProjectsApi abstract type
 */
@Injectable({
  providedIn: 'root',
})
export class ProjectsApiService implements ProjectsApi {
  deletedProjectsIds$ = this.store.select(projectsQuery.getDeletedProjectsIds);

  permissionDeniedProjectsIds$ = this.store.select(projectsQuery.getPermissionDeniedProjectsIds);

  isProjectsLoaded$ = this.store.select(projectsQuery.getLoaded);

  allProjects$ = this.store.select(projectsQuery.getAllProjects);
  allProjects = this.store.selectSignal(projectsQuery.getAllProjects);

  selectedProject$ = this.projectsFacade.selectedProject$;
  selectedProject = toSignal(this.selectedProject$);

  selectedProjectId$ = this.store.select(projectsQuery.getSelectedProjectId);

  filesAndFolders$ = this.projectsFacade.filesAndFolders$;
  filesAndFolders = toSignal(this.filesAndFolders$);

  connectLicenseId$ = this.store.select(projectsQuery.getConnectLicenseId);

  allUserProjects$ = this.projectsFacade.allUserProjects$;

  constructor(
    private store: Store,
    private projectsFacade: ProjectsFacade,
    private readonly projectsService: ProjectsService
  ) {}

  resetSelectedProject(): void {
    this.store.dispatch(ProjectsActions.resetSelectedProject());
  }

  setProjectWithoutAccess(projectId: string): void {
    this.store.dispatch(ProjectsActions.setProjectWithoutAccess(projectId));
  }

  loadCustomerProjects() {
    this.projectsFacade.loadCustomerProjects();
  }

  selectProject(projectId) {
    this.projectsFacade.selectProject(projectId);
  }

  getFileProcessingStatus(fileId: string, format: ValidFileProcessingFormats): Observable<FileProcessingStatus> {
    return this.projectsService.getFileProcessingStatus(fileId, format);
  }

  getFilesAndFolders() {
    this.projectsFacade.getFilesAndFolders();
  }

  getFileVersions(fileId: string): Observable<ConnectFileVersion[]> {
    return this.projectsService.getFileVersions(fileId);
  }
}
