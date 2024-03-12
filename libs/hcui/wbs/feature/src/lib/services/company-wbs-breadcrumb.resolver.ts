import { Injectable } from '@angular/core';
import { BreadcrumbData } from '@hcworkspace/hcui/shared/ui';
import { WbsFacade } from '@hcworkspace/hcui/wbs/data-access';
import { TranslocoService } from '@ngneat/transloco';
import { filter, map, take } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class CompanyWbsBreadcrumbResolver {
    constructor(private wbsFacade: WbsFacade, private translocoService: TranslocoService) {}

  resolve() {
    const result$ = this.wbsFacade.selectedCategory$.pipe(
      filter(selectedCategory => selectedCategory != null),
      map((selectedCategory) => {
        const categoryBreadcrumb: BreadcrumbData = {
          path: '/mycontent/companywbs',
          name: this.translocoService.translate('wbs.companyCategoryBreadcrumb')
        };

        const tagBreadcrumb: BreadcrumbData = {
          path: '/mycontent/companywbs',
          name: this.translocoService.translate('workBreakdownStructure.treeNames.' + selectedCategory.treeName),
        };
        return [categoryBreadcrumb, tagBreadcrumb];
      }),
      take(1)
    );

    return result$;
  }
}
