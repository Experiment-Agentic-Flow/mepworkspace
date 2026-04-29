import { Injectable } from '@angular/core';
import { ActivatedRouteSnapshot } from '@angular/router';
import { BreadcrumbData } from '@hcworkspace/shared/user-interface/breadcrumb-data';
import { WbsFacade } from '@hcworkspace/hcui/wbs/data-access';
import { TranslocoService } from '@jsverse/transloco';
import { combineLatest, filter, map, switchMap, take } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class EstimateWbsBreadcrumbResolver {
  constructor(
    private readonly wbsFacade: WbsFacade,
    private readonly transloco: TranslocoService
  ) {}

  resolve(route: ActivatedRouteSnapshot) {
    const isCategoryRoute = route.routeConfig?.path === ':estimateWbsCategory';

    const translate$ = (key: string) => this.transloco.selectTranslate(key, {}, 'wbs').pipe(take(1));

    if (!isCategoryRoute) {
      return translate$('estimateCategoryBreadcrumb').pipe(
        map((label) => [<BreadcrumbData>{ path: '/estimatewbs', name: label }])
      );
    }

    return this.wbsFacade.selectedCategory$.pipe(
      filter((category) => !!category),
      take(1),
      switchMap((selectedCategory) =>
        combineLatest([
          translate$('estimateCategoryBreadcrumb'),
          translate$(`treeNames.${selectedCategory.treeName}`),
        ]).pipe(
          map(([categoryLabel, treeLabel]) => {
            const categoryBreadcrumb: BreadcrumbData = {
              path: '/estimatewbs',
              name: categoryLabel,
            };
            const tagBreadcrumb: BreadcrumbData = {
              path: '/estimatewbs',
              name: treeLabel,
            };
            return [categoryBreadcrumb, tagBreadcrumb];
          })
        )
      )
    );
  }
}
