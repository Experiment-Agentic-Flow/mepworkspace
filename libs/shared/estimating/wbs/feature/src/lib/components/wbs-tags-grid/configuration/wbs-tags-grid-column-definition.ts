import { Injectable } from '@angular/core';
import { createAsyncRule, createColumnOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { TranslocoService } from '@ngneat/transloco';
import { WbsFacade } from '@hcworkspace/hcui/wbs/data-access';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

@Injectable()
export class WbsTagsGridColumnDefinition {
  wbsTagsNamesList: string[];

  constructor(private translocoService: TranslocoService, private wbsFacade: WbsFacade) {
    this.wbsFacade.tagsForCategory$.pipe(takeUntilDestroyed()).subscribe((tags) => {
      this.wbsTagsNamesList = tags.map((tag) => tag.nodeName);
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
      createAsyncRule({
        type: 'async',
        message: this.translocoService.translate('workBreakdownStructure.workBreakdownValidations.nameRequired'),
        validationCallback: this.validateUserInputTagEmpty.bind(this),
        reevaluate: true,
      }),
      createAsyncRule({
        type: 'async',
        message: this.translocoService.translate('workBreakdownStructure.workBreakdownValidations.nameAlreadyExists'),
        validationCallback: this.validateUserInputTagAlreadyExists.bind(this),
        reevaluate: true,
      }),
    ],
  });

  validateUserInputTagEmpty(event) {
    const userInput = event.value;
    if (!(userInput === undefined || userInput === null || userInput.length === 0 || userInput.trim().length === 0))
      return Promise.resolve(true);
    else return Promise.resolve(false);
  }

  validateUserInputTagAlreadyExists(event) {
    const userInput = event.value;

    if (!this.wbsTagsNamesList.includes(userInput)) return Promise.resolve(true);
    else return Promise.resolve(false);
  }
}
