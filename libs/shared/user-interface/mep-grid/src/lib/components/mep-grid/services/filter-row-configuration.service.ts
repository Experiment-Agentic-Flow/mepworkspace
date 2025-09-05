import { Injectable } from '@angular/core';
import { TranslocoService } from '@jsverse/transloco';
import { FilterRow } from 'devextreme/common/grids';

@Injectable()
export class FilterRowConfigurationService {
  constructor(private translocoService: TranslocoService) {}

  public performFilterRowTranslations(filterRow: FilterRow) {
    filterRow.operationDescriptions = {
      between: this.translocoService.translate('mepGrid.filterRow.between'),
      contains: this.translocoService.translate('mepGrid.filterRow.contains'),
      endsWith: this.translocoService.translate('mepGrid.filterRow.endsWith'),
      equal: this.translocoService.translate('mepGrid.filterRow.equals'),
      greaterThan: this.translocoService.translate('mepGrid.filterRow.greaterThan'),
      greaterThanOrEqual: this.translocoService.translate('mepGrid.filterRow.greaterThanOrEqual'),
      lessThan: this.translocoService.translate('mepGrid.filterRow.lessThan'),
      lessThanOrEqual: this.translocoService.translate('mepGrid.filterRow.lessThanOrEqual'),
      notContains: this.translocoService.translate('mepGrid.filterRow.notContains'),
      notEqual: this.translocoService.translate('mepGrid.filterRow.notEquals'),
      startsWith: this.translocoService.translate('mepGrid.filterRow.startsWith'),
    };
    filterRow.resetOperationText = this.translocoService.translate('mepGrid.filterRow.reset');
    filterRow.showAllText = '(' + this.translocoService.translate('allText') + ')';

    return filterRow;
  }
}
