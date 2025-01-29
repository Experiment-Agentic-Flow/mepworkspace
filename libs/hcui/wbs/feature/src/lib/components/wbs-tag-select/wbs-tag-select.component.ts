import { Component, computed, inject, input, signal, WritableSignal } from '@angular/core';
import { NgSelectComponent, NgSelectModule } from '@ng-select/ng-select';
import { FormsModule } from '@angular/forms';
import { WbsNode, WbsNodeExtended } from '@hcworkspace/hcui/wbs/model';
import { DxTemplateModule, DxTooltipModule } from 'devextreme-angular';
import { TranslocoModule } from '@ngneat/transloco';
import { CommonModule } from '@angular/common';
import { WbsFacade } from '@hcworkspace/hcui/wbs/data-access';

@Component({
  selector: 'mep-wbs-tag-select',
  standalone: true,
  imports: [
    FormsModule,
    CommonModule,
    NgSelectComponent,
    NgSelectModule,
    DxTooltipModule,
    DxTemplateModule,
    TranslocoModule,
  ],
  templateUrl: './wbs-tag-select.component.html',
  styleUrl: './wbs-tag-select.component.scss',
})
export class WbsTagSelectComponent {  
  readonly wbsTags = input([], { transform: this.trimValues });
  readonly noWbsTagsFoundText = input<string>('');
  readonly selectedTag = input<WbsNodeExtended>(undefined);
  private wbsFacade = inject(WbsFacade);

  readonly MULTIPLE_VALUES = 'Multiple Values';

  searchText: WritableSignal<string> = signal('');

  filteredWbsTags = computed<WbsNode[]>(() => {
    const searchTerm = this.searchText()?.toLowerCase();
    return this.wbsTags().filter((tag) => tag.nodeName.toLowerCase().includes(searchTerm));
  });

  onSearchTextChanged(searchText) {
    this.searchText.set(searchText);
  }

  onClearSearch() {
    this.searchText.set('');
  }

  onClose() {
    this.searchText.set('');
  }

  onTagChanged(selectedWbsTag: WbsNode) {
    let newSelection: WbsNodeExtended;
    if (!selectedWbsTag) {
      newSelection = { treeId: this.selectedTag().treeId, treeName: this.selectedTag().treeName } as WbsNodeExtended;
    } else {
      newSelection = {
        ...selectedWbsTag,
        treeName: this.selectedTag().treeName,
      } as WbsNodeExtended;
    }
    const updatedTags = this.wbsFacade
      .selectedNodesExtended()
      .map((tag) => (tag.treeId === newSelection.treeId ? newSelection : tag));
    this.wbsFacade.setSelectedNodesExtended(updatedTags);
  }

  private trimValues(wbsNodes: WbsNode[]): WbsNode[] {
    return wbsNodes.map((tag) => ({
      ...tag,
      nodeName: tag.nodeName.trim(),
    }));
  }
}
