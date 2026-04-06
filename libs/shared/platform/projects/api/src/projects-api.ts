import { Signal } from '@angular/core';
import { Observable } from 'rxjs';
import { FSObject } from 'trimble-connect-sdk';
import { ConnectFileVersion, FileProcessingStatus, Project, ValidFileProcessingFormats } from '../../model/src';

/**
 * `ProjectsApi` - Defines state and operations that are exposed as part of the libraries public interface
 */
export abstract class ProjectsApi {
  /**
   * Emits ids of projects that have been deleted in Connect. A project id will be remembered as deleted only if the
   * user has tried to get the project.
   */
  abstract deletedProjectsIds$: Observable<string[]>;

  abstract selectedProject$: Observable<Project>;
  abstract selectedProject: Signal<Project>;

  abstract filesAndFolders$: Observable<FSObject[]>;
  abstract filesAndFolders: Signal<FSObject[]>;

  abstract connectLicenseId$: Observable<string>;

  abstract selectedProjectId$: Observable<string>;

  abstract allUserProjects$: Observable<any>;

  /**
   * Emits ids of projects where the user does not have permissions (probably not invited to the project). A project id
   * will be remembered as having permissions denied only if the user has tried to access somehow (e.g. requested to
   * get its files).
   */
  abstract readonly permissionDeniedProjectsIds$: Observable<string[]>;

  abstract readonly isProjectsLoaded$: Observable<boolean>;

  abstract readonly allProjects$: Observable<Project[]>;
  abstract readonly allProjects: Signal<Project[]>;

  /**
   * Resets the objects related to the selected project in state to their default values
   * */
  abstract resetSelectedProject(): void;

  /**
   * Sets the selected project in state to a project with no access
   * */
  abstract setProjectWithoutAccess(projectId: string): void;

  abstract loadCustomerProjects(): void;

  abstract selectProject(projectId): void;

  abstract getFileProcessingStatus(
    fieldId: string,
    format: ValidFileProcessingFormats
  ): Observable<FileProcessingStatus>;

  abstract getFilesAndFolders(): void;

  /**
   * Returns all versions of a file from Trimble Connect.
   * Calls GET /files/{fileId}/versions
   */
  abstract getFileVersions(fileId: string): Observable<ConnectFileVersion[]>;
}
