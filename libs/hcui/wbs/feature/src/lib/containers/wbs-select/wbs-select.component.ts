import { CommonModule } from '@angular/common';
import { Component, inject, input, OnChanges, SimpleChanges } from '@angular/core';
import { WbsFacade } from '@hcworkspace/hcui/wbs/data-access';
import { WbsNode, WorkBreakdownTree } from '@hcworkspace/hcui/wbs/model';
import { WbsTagSelectComponent } from '../../components/wbs-tag-select/wbs-tag-select.component';
import { TranslocoModule, TranslocoService } from '@ngneat/transloco';
import { HcuiEstimatesApi } from '@hcworkspace/hcui/estimates/api';

@Component({
  selector: 'mep-wbs-select',
  standalone: true,
  imports: [CommonModule, TranslocoModule, WbsTagSelectComponent],
  templateUrl: './wbs-select.component.html',
  styleUrl: './wbs-select.component.scss',
})
export class WbsSelectComponent implements OnChanges {
  selectedTagByTreeName = input(new Map<string, string>());

  private hcuiEstimatesApi = inject(HcuiEstimatesApi);
  private wbsFacade = inject(WbsFacade);
  private translocoService = inject(TranslocoService);
  private readonly wbsNodes = this.wbsFacade.wbsNodes();

  wbsTreeList: WorkBreakdownTree[] = [];
  wbsTagsByWbsTreeId = new Map<string, WbsNode[]>();
  selectedWbsTagByTreeId = new Map<string, string>();
  noWbsTagsFoundText = this.translocoService.translate('workBreakdownStructure.noTagsFound');

  ngOnChanges(changes: SimpleChanges): void {
    const { selectedTagByTreeName } = changes;
    if (selectedTagByTreeName) {
      if (this.wbsTreeList.length === 0) {
        this.wbsTreeList = this.hcuiEstimatesApi
          .estimateWbsTreeList()
          .sort((a, b) => this.getTranslatedWbsTreeName(a.name).localeCompare(this.getTranslatedWbsTreeName(b.name)));
      }

      this.wbsTreeList.forEach((wbsTree) => {
        const wbsTreeId = wbsTree.id;
        this.wbsTagsByWbsTreeId.set(wbsTreeId, this.getWbsTagsByWbsTreeId(wbsTreeId));
        this.selectedWbsTagByTreeId.set(
          wbsTreeId,
          this.selectedTagByTreeName().get(this.lowercaseFirstLetter(wbsTree.name))
        );
      });
    }
  }

  private getTranslatedWbsTreeName(wbsTreeName: string): string {
    return this.translocoService.translate('workBreakdownStructure.treeNames.' + wbsTreeName);
  }

  private getWbsTagsByWbsTreeId(wbsTreeId: string): WbsNode[] {
    const wbsTags = this.wbsNodes.filter((node) => node.treeId === wbsTreeId);
    return wbsTags;
  }

  private lowercaseFirstLetter(name: string): string {
    return name ? name.charAt(0).toLowerCase() + name.slice(1) : name;
  }
}
