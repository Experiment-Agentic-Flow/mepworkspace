import { Injectable } from '@angular/core';
import { ActivatedRouteSnapshot } from '@angular/router';
import { BreadcrumbData } from '@hcworkspace/shared/user-interface/breadcrumb-data';
import { TranslocoService } from '@jsverse/transloco';
import { map, take } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class AllEstimatesBreadcrumbResolver {
  constructor(private readonly transloco: TranslocoService) {}

  resolve(route: ActivatedRouteSnapshot) {
    // Return observable with single breadcrumb for All Estimates page
    // Use the same translation key as in the left navigation menu
    return this.transloco.selectTranslate('leftNavigation.allEstimates').pipe(
      take(1),
      map((label) => [<BreadcrumbData>{ path: '/all-estimates', name: label }])
    );
  }
}
