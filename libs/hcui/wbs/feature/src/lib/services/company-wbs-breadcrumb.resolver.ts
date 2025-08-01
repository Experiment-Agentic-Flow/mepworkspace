import { Inject, Injectable } from '@angular/core';
import { ActivatedRouteSnapshot } from '@angular/router';
import { BreadcrumbData } from '@hcworkspace/hcui/shared/ui';
import { WbsFacade } from '@hcworkspace/hcui/wbs/data-access';
import { featureScopeName } from '@hcworkspace/shared/estimating/wbs/feature';
import { ProviderScope, TRANSLOCO_SCOPE, TranslocoService } from '@jsverse/transloco';
import { combineLatest, filter, map, take } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class CompanyWbsBreadcrumbResolver {
  constructor(
    private wbsFacade: WbsFacade,
    private translocoService: TranslocoService,
    @Inject(TRANSLOCO_SCOPE) private translationScopes: ProviderScope[]
  ) {
  }

  resolve(route: ActivatedRouteSnapshot) {
    const result$ = combineLatest([this.wbsFacade.selectedCategory$, this.translocoService.selectTranslate('grid.name', {}, this.translationScopes.find((x) => x.scope === featureScopeName))]).pipe(
      filter(selectedCategory => selectedCategory != null),
      map(([selectedCategory, _]) => {
        const categoryBreadcrumb: BreadcrumbData = {
          path: '/mycontent/companywbs',
          name: this.translocoService.translate('wbs.companyCategoryBreadcrumb')
        };

        if (route.routeConfig.path === ':companyWbsCategory') {
          const tagBreadcrumb: BreadcrumbData = {
            path: '/mycontent/companywbs',
            name: this.translocoService.translate('wbs.treeNames.' + selectedCategory.treeName),
          };

          return [categoryBreadcrumb, tagBreadcrumb];
        }

        return [categoryBreadcrumb];
      }),
      take(1)
    );

    return result$;
  }
}
