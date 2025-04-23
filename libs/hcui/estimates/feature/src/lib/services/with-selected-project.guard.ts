import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { ProjectsApi } from '@hcworkspace/shared/platform/projects/api';
import { NO_PROJECT } from '@hcworkspace/shared/platform/projects/model';
import { combineLatest, of } from 'rxjs';
import { filter, switchMap, take, withLatestFrom } from 'rxjs/operators';

/**
 * If the route has a "projectId" parameter, checks if that project is loaded.
 *
 * If the route does not have a "projectId" parameter, checks if any project is selected.
 *
 * Before either check, this guard loads customer projects if they are not already loaded.
 */
export const canActivateWithSelectedProject: CanActivateFn = (next) => {
  const router = inject(Router);
  const projectsApi = inject(ProjectsApi);

  projectsApi.isProjectsLoaded$.pipe(take(1)).subscribe((isLoaded) => {
    if (!isLoaded) {
      projectsApi.loadCustomerProjects();
    }
  });

  return combineLatest([projectsApi.allProjects$, projectsApi.isProjectsLoaded$]).pipe(
    filter(([_allProjects, isLoaded]) => isLoaded),
    withLatestFrom(projectsApi.selectedProject$),
    switchMap(([allProjects, selectedProject]) => {
      const projectId = next.params?.projectId ?? selectedProject.id;

      if (projectId === NO_PROJECT) {
        return of(true);
      }

      const canActivateRoute =
        allProjects[0].some((project) => project.id === projectId) || selectedProject.access === 'NO_ACCESS';

      return canActivateRoute ? of(true) : buildTree('');
    })
  );

  function buildTree(url: string) {
    return of(router.parseUrl(url));
  }
};
