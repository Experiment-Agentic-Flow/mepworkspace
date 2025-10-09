import { Injectable } from '@angular/core';
import { ActivatedRouteSnapshot } from '@angular/router';
import { BreadcrumbData } from '@hcworkspace/hcui/shared/ui';
import { WbsFacade } from '@hcworkspace/hcui/wbs/data-access';
import { TranslocoService } from '@jsverse/transloco';
import { combineLatest, filter, map, switchMap, take } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class CompanyWbsBreadcrumbResolver {
  constructor(private readonly wbsFacade: WbsFacade, private readonly transloco: TranslocoService) {}

  resolve(route: ActivatedRouteSnapshot) {
    const isCategoryRoute = route.routeConfig?.path === ':companyWbsCategory';

    const t$ = (key: string) => this.transloco.selectTranslate(key, {}, 'wbs').pipe(take(1));

    if (!isCategoryRoute) {
      // Base path: only one breadcrumb, do NOT wait for category state
      return t$('companyCategoryBreadcrumb').pipe(
        map((label) => [<BreadcrumbData>{ path: '/mycontent/companywbs', name: label }])
      );
    }

    return this.wbsFacade.selectedCategory$.pipe(
      filter((c) => !!c),
      take(1),
      switchMap((selectedCategory) =>
        combineLatest([
          t$('companyCategoryBreadcrumb'),
          t$(`treeNames.${selectedCategory.treeName}`),
        ]).pipe(
          map(([rootLabel, treeLabel]) => {
            const categoryBreadcrumb: BreadcrumbData = {
              path: '/mycontent/companywbs',
              name: rootLabel,
            };
            const tagBreadcrumb: BreadcrumbData = {
              path: '/mycontent/companywbs',
              name: treeLabel,
            };
            return [categoryBreadcrumb, tagBreadcrumb];
          })
        )
      )
    );
  }
}
