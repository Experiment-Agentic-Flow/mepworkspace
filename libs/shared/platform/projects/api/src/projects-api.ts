import { Observable } from 'rxjs';

/**
 * `ProjectsApi` - Defines state and operations that are exposed as part of the libraries public interface
 */
export abstract class ProjectsApi {
  /**
   * Observable that emits a boolean value indicating if a project has been deleted in Connect
   * */
  abstract deletedProjectsIds$: Observable<string[]>;

  /**
   * Resets the objects related to the selected project in state to their default values
   * */
  abstract resetSelectedProject(): void;

  /**
   * Sets the selected project in state to a project with no access
   * */
  abstract setProjectWithoutAccess(projectId: string): void;
}
