import { inject, Injectable } from '@angular/core';
import { HcuiEstimatesApi } from '@hcworkspace/hcui/estimates/api';
import { createColumnOptions, MEPColumnOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { TranslocoService } from '@jsverse/transloco';
import { WbsColumnFilterService } from './wbs-column-filter.service';
import { WbsCellTemplateComponent } from '../components/templates/wbs-cell-template/wbs-cell-template.component';
import { WbsEditCellTemplateComponent } from '../components/templates/wbs-edit-cell-template/wbs-edit-cell-template.component';

@Injectable({ providedIn: 'root' })
export class WbsColumnFactory {
  private readonly hcuiEstimatesApi = inject(HcuiEstimatesApi);
  private readonly translocoService = inject(TranslocoService);
  private readonly wbsColumnFilterService = inject(WbsColumnFilterService);

  constructor() {}

  createColumns(options: { allowFiltering: boolean; allowEditing: boolean }): MEPColumnOptions[] {
    // Get list of all WBS trees associated with the current estimate
    const estimateWbsTrees = this.hcuiEstimatesApi.estimateWbsTreeList() || [];

    // Create a column for each WBS tree
    var columns = estimateWbsTrees
      .sort((a, b) => this.getTranslatedWbsTreeName(a.name).localeCompare(this.getTranslatedWbsTreeName(b.name)))
      .map((tree) => {
        const wbsDataField = this.getWbsDataFieldName(tree.name);
        var wbsColumnOptions = createColumnOptions({
          dataField: wbsDataField,
          caption: this.getTranslatedWbsTreeName(tree.name),
          customCellTemplate: {
            templateName: WbsCellTemplateComponent.templateName,
            component: WbsCellTemplateComponent,
          },
          customEditCellTemplate: {
            templateName: WbsEditCellTemplateComponent.templateName,
            component: WbsEditCellTemplateComponent,
          },
          allowEditing: options.allowEditing,
          width: 100,
          allowFiltering: options.allowFiltering,
          allowSorting: false,
        });
        if (options.allowFiltering) {
          wbsColumnOptions.lookup = this.wbsColumnFilterService.getWbsNodeLookup(tree.id);
          wbsColumnOptions.calculateFilterExpression = (filterValue) => {
            return [wbsDataField, '=', filterValue === -1 ? null : filterValue];
          };
        }
        return wbsColumnOptions;
      });

    return columns;
  }

  private getTranslatedWbsTreeName(wbsTreeName: string): string {
    return this.translocoService.translate('workBreakdownStructure.treeNames.' + wbsTreeName);
  }

  private getWbsDataFieldName(defaultTreeName: string) {
    return defaultTreeName === 'Work Breakdown'
      ? 'workBreakdown1'
      : defaultTreeName.charAt(0).toLowerCase() + defaultTreeName.slice(1);
  }
}
