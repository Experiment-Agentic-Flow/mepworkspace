import { Injectable } from '@angular/core';
import { createAsyncRule, createColumnOptions, createRequiredRule } from '@hcworkspace/shared/user-interface/mep-grid';
import { TranslocoService } from '@ngneat/transloco';
import { WbsFacade } from '@hcworkspace/hcui/wbs/data-access';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

@Injectable()
export class WbsTagsGridColumnDefinition {
  wbsTagsNames: string[];

  constructor(private translocoService: TranslocoService, private wbsFacade: WbsFacade) {
    this.wbsFacade.tagsForCategory$.pipe(takeUntilDestroyed()).subscribe((tags) => {
      this.wbsTagsNames = tags.map((tag) => tag.nodeName);
    });
  }

  name = createColumnOptions({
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
      createAsyncRule({
        type: 'async',
        message: this.translocoService.translate('wbs.validationMessage.nameAlreadyExists'),
        validationCallback: this.validateUserInputTagAlreadyExists.bind(this),
        reevaluate: true,
      }),
    ],
  });

  validateUserInputTagAlreadyExists(event) {
    const userInput = event.value;

    if (this.wbsTagsNames.includes(userInput.trim())) {
      return Promise.resolve(false);
    }
    return Promise.resolve(true);
  }
}
