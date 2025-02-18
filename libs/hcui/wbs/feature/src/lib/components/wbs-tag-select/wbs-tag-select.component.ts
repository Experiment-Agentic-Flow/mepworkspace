import { Component, computed, ElementRef, inject, input, signal, ViewChild, WritableSignal } from '@angular/core';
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
  @ViewChild('ngSelect') ngSelect: NgSelectComponent;
  @ViewChild('txtSearch') txtSearch!: ElementRef;

  public readonly MULTIPLE_VALUES = 'Multiple Values';
  private wbsFacade = inject(WbsFacade);
  readonly noWbsTagsFoundText = input<string>('');
  readonly wbsTreeId = input<string>('');

  searchText: WritableSignal<string> = signal('');

  private readonly wbsTags = computed<WbsNode[]>(() => {
    const tags = this.wbsFacade.wbsNodes().filter((tag) => tag.treeId === this.wbsTreeId());
    return this.trimValues(tags);
  });

  selectedTag = computed<WbsNodeExtended>(() => {
    return this.wbsFacade.selectedTagsForMultipleDuplicate()?.find((tag) => tag.treeId === this.wbsTreeId());
  });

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
      .selectedTagsForMultipleDuplicate()
      .map((tag) => (tag.treeId === newSelection.treeId ? newSelection : tag));
    this.wbsFacade.setSelectedTagsForMultipleDuplicate(updatedTags);
  }

  onCreateNewTagClick() {
    this.wbsFacade.isCreateWbsTagPopupVisible.set(true);
    this.wbsFacade.categoryWbsTagId.set(this.selectedTag().treeId);
    this.ngSelect.close();
  }

  private trimValues(wbsNodes: WbsNode[]): WbsNode[] {
    return wbsNodes.map((tag) => ({
      ...tag,
      nodeName: tag.nodeName.trim(),
    }));
  }

  onOpenDrawingSelect() {
    setTimeout(() => {
      if (this.txtSearch) {
        this.txtSearch.nativeElement.focus();
      }
    }, 100);
  }
}
