import { Inject, Injectable } from '@angular/core';
import { ActivatedRouteSnapshot } from '@angular/router';
import { BreadcrumbData } from '@hcworkspace/hcui/shared/ui';
import { WbsFacade } from '@hcworkspace/hcui/wbs/data-access';
// Shared WBS feature scope (has companyCategoryBreadcrumb, treeNames, etc.)
import { TranslocoService } from '@jsverse/transloco';
import { filter, map, of, switchMap, take } from 'rxjs';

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

    // Preload exact scoped key to guarantee it's in cache before sync translate
    const preload$ = this.transloco.selectTranslate('wbs.companyCategoryBreadcrumb').pipe(take(1));

    const translate = (key: string, fallback: string): string => {
      const fullKey = key.startsWith('wbs.') ? key : `wbs.${key}`;
      const value = this.transloco.translate(fullKey);
      return !value || value === fullKey ? fallback : value;
    };

    if (!isCategoryRoute) {
      // Base route – do NOT wait for selectedCategory (prevents spinner)
      return preload$.pipe(
        map(() => {
          const categoryBreadcrumb: BreadcrumbData = {
            path: '/mycontent/companywbs',
            name: translate('companyCategoryBreadcrumb', 'fallback Company Breakdowns'),
          };
          return [categoryBreadcrumb];
        }),
        take(1)
      );
    }

    // Category detail route – need selected category
    return preload$.pipe(
      switchMap(() =>
        this.wbsFacade.selectedCategory$.pipe(
          filter((c) => !!c),
          take(1),
          map((selectedCategory) => {
            const categoryBreadcrumb: BreadcrumbData = {
              path: '/mycontent/companywbs',
              name: translate('companyCategoryBreadcrumb', 'Company Breakdowns'),
            };
            const treeNameRaw = selectedCategory.treeName;
            const treeNameLabel = translate(`treeNames.${treeNameRaw}`, treeNameRaw || 'Category');
            const tagBreadcrumb: BreadcrumbData = {
              path: '/mycontent/companywbs',
              name: treeNameLabel,
            };
            return [categoryBreadcrumb, tagBreadcrumb];
          })
        )
      )
    );

    return result$;
  }
}
