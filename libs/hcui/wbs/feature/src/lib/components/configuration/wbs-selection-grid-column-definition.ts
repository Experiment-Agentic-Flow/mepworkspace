import { Injectable } from '@angular/core';
import { WorkBreakdownTree } from '@hcworkspace/hcui/wbs/model';
import { createColumnOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { take } from 'rxjs/operators';
import { WbsExtendedCellTemplateComponent } from '../templates/wbs-extended-cell-template/wbs-extended-cell-template.component';
import { WbsExtendedGroupingCellTemplateComponent } from '../templates/wbs-extended-grouping-cell-template/wbs-extended-grouping-cell-template.component';
import { TranslocoService } from '@jsverse/transloco';
import { HcuiEstimatesApi } from '@hcworkspace/hcui/estimates/api';

@Injectable()
export class WbsSelectionGridColumnDefinition {
  wbsTreeList: WorkBreakdownTree[];
  constructor(
    private hcuiEstimatesApi: HcuiEstimatesApi,
    private translocoService: TranslocoService
  ) {
    this.hcuiEstimatesApi.estimateWbsTreeList$.pipe(take(1)).subscribe((wbsTreeList) => {
      this.wbsTreeList = wbsTreeList;
    });
  }

  nodeName = createColumnOptions({
    dataField: 'nodeName',
    cssClass: 'read-only-cell',
    customCellTemplate: {
      templateName: 'wbsExtendedCellTemplate',
      component: WbsExtendedCellTemplateComponent,
    },
    allowFiltering: true,
  });

  categoryName = createColumnOptions({
    dataField: 'treeId',
    allowGrouping: true,
    groupIndex: 0,
    calculateDisplayValue: this.getTreeName.bind(this),
    visible: false,
    customGroupCellTemplate: {
      templateName: 'wbsExtendedGroupingCellTemplate',
      component: WbsExtendedGroupingCellTemplateComponent,
    },
  });

  getTreeName(value) {
    const tree = this.wbsTreeList.find((tree) => tree.id === value.treeId);
    const treeName = tree?.name ? tree.name : 'Work Breakdown';
    return this.translocoService.translate('workBreakdownStructure.treeNames.' + treeName);
  }
}
