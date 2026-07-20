import { Inject, Injectable } from '@angular/core';
import { createColumnOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { ProviderScope, TRANSLOCO_SCOPE, TranslocoService } from '@jsverse/transloco';
import { featureScopeName } from '../../../transloco.scope';

@Injectable()
export class WbsGridColumnDefinition {
  name: any;
  industry: any;
  translationScopes: ProviderScope[];
  constructor(
    private translocoService: TranslocoService,
    @Inject(TRANSLOCO_SCOPE) translationScopes: ProviderScope[]
  ) {
    this.translationScopes = translationScopes;
    this.createColumns();
  }
  createColumns() {
    this.translocoService
      .selectTranslate(
        'grid.name',
        {},
        this.translationScopes.find((x) => x.scope === featureScopeName)
      )
      .pipe()
      .subscribe((value) => {
        this.name = createColumnOptions({
          dataField: 'name',
          caption: this.translocoService.translate('wbs.grid.name'),
          cssClass: 'read-only-cell',
          allowSorting: false,
          allowSearch: false,
          allowFiltering: false,
        });

        this.industry = createColumnOptions({
          dataField: 'industry',
          caption: this.translocoService.translate('wbs.grid.industry'),
          cssClass: 'read-only-cell',
          allowSorting: false,
          allowSearch: false,
          allowFiltering: false,
        });
      });
  }
}
