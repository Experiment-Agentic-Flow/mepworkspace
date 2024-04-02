import { Injectable } from '@angular/core';
import { createColumnOptions, createCustomRule, createRequiredRule } from '@hcworkspace/shared/user-interface/mep-grid';
import { TranslocoService } from '@ngneat/transloco';
import { WbsFacade } from '@hcworkspace/hcui/wbs/data-access';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

@Injectable()
export class WbsTagsGridColumnDefinition {
  wbsTagsNames: string[];

  constructor(private translocoService: TranslocoService, private wbsFacade: WbsFacade) {
    this.wbsFacade.wbsNodes$.pipe(takeUntilDestroyed()).subscribe((tags) => {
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
      createCustomRule({
        type: 'custom',
        message: this.translocoService.translate('wbs.validationMessage.nameAlreadyExists'),
        validationCallback: (event) => this.validateUserInputTagAlreadyExists(event),
        ignoreEmptyValue: true,
        reevaluate: false,
      }),
    ],
  });

  validateUserInputTagAlreadyExists(event) {
    const userInput = event.value;

    if (this.wbsTagsNames.includes(userInput.trim())) {
      return false;
    }
    return true;
  }
}
