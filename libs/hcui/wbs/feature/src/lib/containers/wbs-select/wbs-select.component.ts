import { CommonModule } from '@angular/common';
import { Component, computed, EventEmitter, inject, input, Output } from '@angular/core';
import { WbsFacade } from '@hcworkspace/hcui/wbs/data-access';
import { WbsNode, WbsNodeExtended, WorkBreakdownTree } from '@hcworkspace/hcui/wbs/model';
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
  @Output() wbsTagSelectionChanged = new EventEmitter<WbsNodeExtended>();
  //selectedTagByTreeName = input<Map<string, string>>(new Map());
  selectedWbsTags = input<WbsNodeExtended[]>([]);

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
    const wbsTagsByWbsTreeId = new Map<string, WbsNode[]>();
    this.wbsTreeList().forEach((wbsTree) => {
      wbsTagsByWbsTreeId.set(wbsTree.id, this.getWbsTagsByWbsTreeId(wbsTree.id));
    });
    return wbsTagsByWbsTreeId;
  });

  // selectedWbsTagByTreeId = computed<Map<string, string>>(() => {
  //   const selectedWbsTagByTreeId = new Map<string, string>();
  //   this.wbsTreeList().forEach((wbsTree) => {
  //     selectedWbsTagByTreeId.set(
  //       wbsTree.id,
  //       this.selectedTagByTreeName()?.get(this.lowercaseFirstLetter(wbsTree.name))
  //     );
  //   });
  //   return selectedWbsTagByTreeId;
  // });

  selectedWbsTag(treeId: string): WbsNodeExtended {
    return this.selectedWbsTags()?.find((tag) => tag.treeId === treeId);
  }

  onWbsTagSelectionChanged($event: WbsNode) {
    const selectedWbsNode: WbsNodeExtended = {
      ...$event,
      treeName: this.wbsTreeList()?.find((tree) => tree.id === $event.treeId).name,
      color: '',
      isSelected: false,
    };
    this.wbsTagSelectionChanged.emit(selectedWbsNode);
  }

  private getTranslatedWbsTreeName(wbsTreeName: string): string {
    return this.translocoService.translate('workBreakdownStructure.treeNames.' + wbsTreeName);
  }

  private getWbsTagsByWbsTreeId(wbsTreeId: string): WbsNode[] {
    const wbsTags = this.wbsNodes
      .filter((node) => node.treeId === wbsTreeId);
    
    return wbsTags;
  }
  
  private lowercaseFirstLetter(name: string): string {
    return name ? name.charAt(0).toLowerCase() + name.slice(1) : name;
  }
}
