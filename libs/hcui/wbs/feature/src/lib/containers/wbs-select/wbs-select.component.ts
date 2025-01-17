import { CommonModule } from '@angular/common';
import { Component, computed, inject, input } from '@angular/core';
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
export class WbsSelectComponent {
  selectedTagByTreeName = input<Map<string, string>>(new Map());

  private hcuiEstimatesApi = inject(HcuiEstimatesApi);
  private wbsFacade = inject(WbsFacade);
  private translocoService = inject(TranslocoService);
  private readonly wbsNodes = this.wbsFacade.wbsNodes();

  noWbsTagsFoundText = this.translocoService.translate('workBreakdownStructure.noTagsFound');

  wbsTreeList = computed<WorkBreakdownTree[]>(() => {
    return this.hcuiEstimatesApi
      .estimateWbsTreeList()
      .sort((a, b) => this.getTranslatedWbsTreeName(a.name).localeCompare(this.getTranslatedWbsTreeName(b.name)));
  });

  wbsTagsByWbsTreeId = computed<Map<string, WbsNode[]>>(() => {
    return this.setWbsTagsByWbsTreeId(this.wbsTreeList());
  });

  selectedWbsTagByTreeId = computed<Map<string, string>>(() => {
    const selectedTagByTreeName = this.selectedTagByTreeName();
    return this.setSelectedTag(this.wbsTreeList(), selectedTagByTreeName);
  });

  private setWbsTagsByWbsTreeId(wbsTreeList: WorkBreakdownTree[]): Map<string, WbsNode[]> {
    const wbsTagsByWbsTreeId = new Map<string, WbsNode[]>();
    wbsTreeList.forEach((wbsTree) => {
      wbsTagsByWbsTreeId.set(wbsTree.id, this.getWbsTagsByWbsTreeId(wbsTree.id));
    });
    return wbsTagsByWbsTreeId;
  }

  private setSelectedTag(
    wbsTreeList: WorkBreakdownTree[],
    selectedTagByTreeName: Map<string, string>
  ): Map<string, string> {
    const selectedWbsTagByTreeId = new Map<string, string>();
    wbsTreeList.forEach((wbsTree) => {
      selectedWbsTagByTreeId.set(wbsTree.id, selectedTagByTreeName.get(this.lowercaseFirstLetter(wbsTree.name)));
    });
    return selectedWbsTagByTreeId;
  }

  private getTranslatedWbsTreeName(wbsTreeName: string): string {
    return this.translocoService.translate('workBreakdownStructure.treeNames.' + wbsTreeName);
  }

  private getWbsTagsByWbsTreeId(wbsTreeId: string): WbsNode[] {
    return this.wbsNodes.filter((node) => node.treeId === wbsTreeId);
  }

  private lowercaseFirstLetter(name: string): string {
    return name ? name.charAt(0).toLowerCase() + name.slice(1) : name;
  }
}
