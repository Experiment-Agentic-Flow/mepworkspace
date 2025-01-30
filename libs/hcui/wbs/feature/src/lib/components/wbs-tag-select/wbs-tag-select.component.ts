import { Component, computed, inject, input, signal, viewChild, WritableSignal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { WbsNode, WbsNodeExtended } from '@hcworkspace/hcui/wbs/model';
import { WbsFacade } from '@hcworkspace/hcui/wbs/data-access';
import { NgSelectComponent, NgSelectModule } from '@ng-select/ng-select';
import { DxTemplateModule, DxTooltipModule } from 'devextreme-angular';
import { TranslocoModule } from '@ngneat/transloco';
import { CommonModule } from '@angular/common';


@Component({
  selector: 'mep-wbs-tag-select',
  standalone: true,
  imports: [
    FormsModule,
    CommonModule,
    NgSelectModule,
    NgSelectComponent,
    DxTooltipModule,
    DxTemplateModule,
    TranslocoModule,
  ],
  templateUrl: './wbs-tag-select.component.html',
  styleUrl: './wbs-tag-select.component.scss',
})

export class WbsTagSelectComponent {
  ngSelect = viewChild<NgSelectComponent>('ngSelect');

  public readonly MULTIPLE_VALUES = 'Multiple Values';  
  private wbsFacade = inject(WbsFacade);
  readonly wbsTags = input([], { transform: this.trimValues });

  readonly noWbsTagsFoundText = input<string>('');
  readonly selectedTag = input<WbsNodeExtended>(undefined);  
  
  readonly selectedTagName = input<string>(undefined);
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

  onCreateNewTagClick() {
    this.wbsFacade.isCreateWbsTagPopupVisible.set(true);
    this.ngSelect().close();
  }

  private trimValues(wbsNodes: WbsNode[]): WbsNode[] {
    return wbsNodes.map((tag) => ({
      ...tag,
      nodeName: tag.nodeName.trim(),
    }));
  }
}
