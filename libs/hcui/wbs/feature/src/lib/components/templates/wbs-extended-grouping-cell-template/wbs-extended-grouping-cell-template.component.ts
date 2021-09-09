import { Component, Input } from '@angular/core';
import { WorkBreakdownTree } from '@hcworkspace/data-models/estimate-models';
import { WbsStateService } from '@hcworkspace/hcui/wbs/data-access';
import { BaseCellTemplateComponent, MEPExtensionMethods } from '@hcworkspace/shared/user-interface/mep-grid';
import { TranslocoService } from '@ngneat/transloco';
import { take } from 'rxjs/operators';

@Component({
  selector: 'mep-wbs-extended-grouping-cell-template',
  templateUrl: './wbs-extended-grouping-cell-template.component.html',
  styleUrls: ['./wbs-extended-grouping-cell-template.component.scss'],
})
export class WbsExtendedGroupingCellTemplateComponent extends BaseCellTemplateComponent {
  @Input() extensionMethods: MEPExtensionMethods;
  @Input() isGroupingApplied: boolean;

  wbsTreeList: WorkBreakdownTree[];

  constructor(private translocoService: TranslocoService, private wbsStateService: WbsStateService) {
    super();
    this.wbsStateService.estimateWbsTreeList$.pipe(take(1)).subscribe((wbsTreeList) => {
      this.wbsTreeList = wbsTreeList;
    });
  }

  getTreeName = (rowData) => {
    const treeId = rowData.data.key;
    return this.wbsTreeList.find((tree) => tree.id === treeId)?.name;
  };
}
