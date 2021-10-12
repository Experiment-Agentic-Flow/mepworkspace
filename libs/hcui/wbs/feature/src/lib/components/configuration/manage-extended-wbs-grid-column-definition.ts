import { Injectable } from '@angular/core';
import { WorkBreakdownTree } from '@hcworkspace/data-models/estimate-models';
import { WbsStateService } from '@hcworkspace/hcui/wbs/data-access';
import { createColumnOptions, createRequiredRule } from '@hcworkspace/shared/user-interface/mep-grid';
import { TranslocoService } from '@ngneat/transloco';
import { take } from 'rxjs/operators';
import { ManageExtendedCellTemplateComponent } from '../templates/manage-extended-cell-template/manage-extended-cell-template.component';
import { ManageExtendedEditCellTemplateComponent } from '../templates/manage-extended-edit-cell-template/manage-extended-edit-cell-template.component';
import { ManageExtendedGroupingCellTemplateComponent } from '../templates/manage-extended-grouping-cell-template/manage-extended-grouping-cell-template.component';

@Injectable()
export class ManageExtendedWbsGridColumnDefinition {

  wbsTreeList: WorkBreakdownTree[];

  constructor(private translocoService: TranslocoService, private wbsStateService: WbsStateService) {
    this.wbsStateService.estimateWbsTreeList$.pipe(take(1)).subscribe((wbsTreeList) => {
      this.wbsTreeList = wbsTreeList;
    });
  }

 tagName = createColumnOptions({
    dataField: 'nodeName',
    cssClass: 'read-only-cell',
    sortOrder: 'asc',
    caption: this.translocoService.translate('workBreakdownStructure.tagName'),
    customCellTemplate: {
      templateName: 'manageExtendedCellTemplate',
      component: ManageExtendedCellTemplateComponent //manage wbs extended
    },
    allowEditing: true,
    validationRules: [
      createRequiredRule({
        type: 'required',
        trim: true,
        message: this.translocoService.translate('workBreakdownStructure.workBreakdownValidations.emptyTagName'),
    })],
  });

  category = createColumnOptions({
    dataField: 'treeId',
    visible: false,
    allowFiltering: true,
    allowGrouping: true,
    groupIndex: 0,
    calculateDisplayValue: this.getTreeName.bind(this),
    sortOrder: 'asc',
    customGroupCellTemplate: {
      templateName: 'customGroupCellTemplate',
      component: ManageExtendedGroupingCellTemplateComponent,
    },
  });

  getTreeName(value) {
    const tree = this.wbsTreeList.find((tree) => tree.id === value.treeId);
    const treeName = tree?.name ? tree.name : 'Work Breakdown';
    return this.translocoService.translate('workBreakdownStructure.treeNames.' + treeName);
  }
}
