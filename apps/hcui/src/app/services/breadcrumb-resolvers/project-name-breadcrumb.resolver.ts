import { Injectable, OnDestroy } from '@angular/core';
import { ActivatedRouteSnapshot, Resolve } from '@angular/router';
import { BreadcrumbData } from '@hcworkspace/hcui/shared/ui';
import { ProjectsFacade } from '@hcworkspace/shared/platform/projects/data-access';
import { Observable, Subject } from 'rxjs';
import { map, takeUntil } from 'rxjs/operators';

@Injectable({
  providedIn: 'root',
})
export class ProjectNameBreadcrumbResolver implements Resolve<Observable<BreadcrumbData[]>>, OnDestroy {
  readonly unsubscribe$ = new Subject();

  constructor(private projectFacade: ProjectsFacade) {}

  resolve(route: ActivatedRouteSnapshot): Observable<BreadcrumbData[]> {
    return this.projectFacade.selectedProject$.pipe(
      takeUntil(this.unsubscribe$),
      map((selectedProject) => {
        const projectBreadCrumb = {
          path: '/projects',
          routeTranslationKey: 'projects',
        };

        const projectNameBreadCrumb = {
          name: selectedProject.name,
          path: `${selectedProject.id}/estimates`,
        };

        return [projectBreadCrumb, projectNameBreadCrumb];
      })
    );
  }

  ngOnDestroy(): void {
    this.unsubscribe$.next();
  }
}
