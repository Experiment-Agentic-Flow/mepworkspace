import { Inject, Injectable } from '@angular/core';
import { createColumnOptions, createCustomRule, createRequiredRule } from '@hcworkspace/shared/user-interface/mep-grid';
import { ProviderScope, TRANSLOCO_SCOPE, TranslocoService } from '@jsverse/transloco';
import { WbsFacade } from '@hcworkspace/hcui/wbs/data-access';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { featureScopeName } from '../../../transloco.scope';
import { combineLatest } from 'rxjs';

@Injectable()
export class WbsTagsGridColumnDefinition {
  name: any;
  wbsTagsNames: string[];
  translationScopes: ProviderScope[];

  constructor(
    private translocoService: TranslocoService,
    private wbsFacade: WbsFacade,
    @Inject(TRANSLOCO_SCOPE) translationScopes: ProviderScope[]
  ) {
    combineLatest([this.wbsFacade.wbsNodes$, this.wbsFacade.selectedCategory$])
      .pipe(takeUntilDestroyed())
      .subscribe(([tags, category]) => {
        this.wbsTagsNames = tags
        .filter((tag) => tag.treeId === category.id)
        .map((tag) => tag.nodeName);
      });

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
      .subscribe(() => {
        this.name = createColumnOptions({
          dataField: 'name',
          caption: this.translocoService.translate('wbs.grid.name'),
          cssClass: 'read-only-cell',
          allowSorting: false,
          allowSearch: false,
          allowFiltering: false,
          allowEditing: true,

          validationRules: [
            createRequiredRule({
              message: this.translocoService.translate('wbs.validationMessage.nameRequired'),
            }),
            createCustomRule({
              type: 'custom',
              message: this.translocoService.translate('wbs.validationMessage.nameAlreadyExists'),
              validationCallback: (event) => this.validateUserInputTagAlreadyExists(event),
              ignoreEmptyValue: true,
              reevaluate: false,
            }),
          ],
        });
      });
  }

  validateUserInputTagAlreadyExists(event) {
    const userInput = event.value;
    if (this.wbsTagsNames.some(tag => tag.trim().toLowerCase() === userInput.trim().toLowerCase())) {
      return false;
    }
    return true;
  }
}
