import { Injectable } from "@angular/core";
import { TranslocoService } from "@ngneat/transloco";
import { FilterRow } from "devextreme/common/grids";

@Injectable({
  providedIn: 'root',
})

export class FilterRowConfigurationService{

  public performFilterRowTranslations(filterRow: FilterRow, translocoService: TranslocoService) {
    filterRow.operationDescriptions = {
      between: translocoService.translate('mepGrid.filterRow.between'),
      contains: translocoService.translate('mepGrid.filterRow.contains'),
      endsWith: translocoService.translate('mepGrid.filterRow.endsWith'),
      equal: translocoService.translate('mepGrid.filterRow.equals'),
      greaterThan: translocoService.translate('mepGrid.filterRow.greaterThan'),
      greaterThanOrEqual: translocoService.translate('mepGrid.filterRow.greaterThanOrEqual'),
      lessThan: translocoService.translate('mepGrid.filterRow.lessThan'),
      lessThanOrEqual: translocoService.translate('mepGrid.filterRow.lessThanOrEqual'),
      notContains: translocoService.translate('mepGrid.filterRow.notContains'),
      notEqual: translocoService.translate('mepGrid.filterRow.notEquals'),
      startsWith: translocoService.translate('mepGrid.filterRow.startsWith'),
    };
    filterRow.resetOperationText = translocoService.translate('mepGrid.filterRow.reset');
    filterRow.showAllText = '(' + translocoService.translate('allText') + ')';

    return filterRow;
  }

}
