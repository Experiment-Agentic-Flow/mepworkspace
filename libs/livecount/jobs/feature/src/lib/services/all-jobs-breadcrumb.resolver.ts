import { Injectable } from '@angular/core';
import { ActivatedRouteSnapshot } from '@angular/router';
import { BreadcrumbData } from '@hcworkspace/shared/user-interface/breadcrumb-data';
import { TranslocoService } from '@jsverse/transloco';
import { map, take } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class AllJobsBreadcrumbResolver {
  constructor(private readonly transloco: TranslocoService) {}

  resolve(route: ActivatedRouteSnapshot) {
    // Check if showAllJobs is true in route data
    const showAllJobs = route.data['showAllJobs'];

    if (!showAllJobs) {
      // Return empty array when showAllJobs is false (breadcrumb won't show)
      return this.transloco.selectTranslate('leftNavigation.allJobs').pipe(
        take(1),
        map(() => [])
      );
    }

    // Return observable with single breadcrumb for All Jobs page
    // Use the same translation key as in the left navigation menu
    return this.transloco.selectTranslate('leftNavigation.allJobs').pipe(
      take(1),
      map((label) => [<BreadcrumbData>{ path: '/all-jobs', name: label }])
    );
  }
}
