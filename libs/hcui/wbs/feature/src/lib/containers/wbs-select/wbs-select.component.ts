import { CommonModule } from '@angular/common';
import { Component, inject } from '@angular/core';
import { WbsFacade } from '@hcworkspace/hcui/wbs/data-access';
import { WbsNode, WorkBreakdownTree } from '@hcworkspace/hcui/wbs/model';
import { WbsTagSelectComponent } from '../../components/wbs-tag-select/wbs-tag-select.component';
import { TranslocoModule, TranslocoService } from '@ngneat/transloco';
import { HcuiEstimatesApi } from '@hcworkspace/hcui/estimates/api';
import { HcuiWbsApi } from '@hcworkspace/hcui/wbs/api';

@Component({
  selector: 'mep-wbs-select',
  standalone: true,
  imports: [CommonModule, TranslocoModule, WbsTagSelectComponent],
  templateUrl: './wbs-select.component.html',
  styleUrl: './wbs-select.component.scss',
})
export class WbsSelectComponent {
  private hcuiEstimatesApi = inject(HcuiEstimatesApi);
  private wbsFacade = inject(WbsFacade);
  private translocoService = inject(TranslocoService);
  private readonly hcuiWbsApi = inject(HcuiWbsApi);
  private readonly wbsNodes = this.wbsFacade.wbsNodes();

  wbsTreeList: WorkBreakdownTree[] = [];
  wbsTagsByWbsTreeId = new Map<string, WbsNode[]>();
  noWbsTagsFoundText = this.translocoService.translate('workBreakdownStructure.noTagsFound');

  ngOnInit(): void {
    this.wbsTreeList = this.hcuiEstimatesApi
      .estimateWbsTreeList()
      .sort((a, b) => this.getTranslatedWbsTreeName(a.name).localeCompare(this.getTranslatedWbsTreeName(b.name)));
    this.wbsTreeList.forEach((wbsTree) => {
      this.wbsTagsByWbsTreeId.set(wbsTree.id, this.getWbsTagsByWbsTreeId(wbsTree.id));
    });
  }

  private getTranslatedWbsTreeName(wbsTreeName: string): string {
    return this.translocoService.translate('workBreakdownStructure.treeNames.' + wbsTreeName);
  }

  private getWbsTagsByWbsTreeId(wbsTreeId: string): WbsNode[] {
    const wbsTags = this.wbsNodes
      .filter((node) => node.treeId === wbsTreeId);

    this.hcuiWbsApi.sortTagsByNodeName(wbsTags);
    
    return wbsTags;
  }
}
