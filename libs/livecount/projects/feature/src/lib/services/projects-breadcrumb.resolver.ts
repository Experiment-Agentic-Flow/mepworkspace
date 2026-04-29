import { Injectable } from '@angular/core';
import { ActivatedRouteSnapshot, Resolve } from '@angular/router';
import { BreadcrumbData } from '@hcworkspace/shared/user-interface/breadcrumb-data';
import { TranslocoService } from '@jsverse/transloco';
import { Observable, of } from 'rxjs';
import { map } from 'rxjs/operators';

@Injectable({
  providedIn: 'root',
})
export class ProjectsBreadcrumbResolver implements Resolve<BreadcrumbData[]> {
  constructor(private transloco: TranslocoService) {}

  resolve(route: ActivatedRouteSnapshot): Observable<BreadcrumbData[]> {
    return this.transloco.selectTranslate('leftNavigation.projects').pipe(
      map((translation) => {
        const breadcrumbs: BreadcrumbData[] = [];
        breadcrumbs.push({
          name: translation,
          path: '/projects',
        });
        return breadcrumbs;
      })
    );
  }
}
