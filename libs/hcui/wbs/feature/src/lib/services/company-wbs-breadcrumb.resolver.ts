import { Inject, Injectable } from '@angular/core';
import { BreadcrumbData } from '@hcworkspace/hcui/shared/ui';
import { WbsFacade } from '@hcworkspace/hcui/wbs/data-access';
import { featureScopeName } from '@hcworkspace/shared/estimating/wbs/feature';
import { ProviderScope, TRANSLOCO_SCOPE, TranslocoService } from '@ngneat/transloco';
import { combineLatest, filter, map, switchMap, take, zip } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class CompanyWbsBreadcrumbResolver {
  selectedCategory: { id: string; name: string; treeName: string; forestId: string; };
  constructor(
    private wbsFacade: WbsFacade,
    private translocoService: TranslocoService,
    @Inject(TRANSLOCO_SCOPE) private translationScopes: ProviderScope[]
  ) {
  }

  resolve() {
    const result$ = combineLatest([this.wbsFacade.selectedCategory$, this.translocoService.selectTranslate('grid.name', {}, this.translationScopes.find((x) => x.scope === featureScopeName))]).pipe(
      filter(selectedCategory => selectedCategory != null),
      map(([selectedCategory,_]) => {
        const categoryBreadcrumb: BreadcrumbData = {
          path: '/mycontent/companywbs',
          name: this.translocoService.translate('wbs.companyCategoryBreadcrumb')
        };

        const tagBreadcrumb: BreadcrumbData = {
          path: '/mycontent/companywbs',
          name: this.translocoService.translate('wbs.treeNames.' + selectedCategory.treeName),
        };
        return [categoryBreadcrumb, tagBreadcrumb];
      }),
      take(1)
    );

    return result$;
  }
}
