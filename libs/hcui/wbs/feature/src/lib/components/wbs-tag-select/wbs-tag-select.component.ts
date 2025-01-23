import { Component, computed, EventEmitter, inject, input, Output, signal, WritableSignal } from '@angular/core';
import { NgSelectComponent, NgSelectModule } from '@ng-select/ng-select';
import { FormsModule } from '@angular/forms';
import { WbsNode, WbsNodeExtended } from '@hcworkspace/hcui/wbs/model';
import { DxTemplateModule, DxTooltipModule } from 'devextreme-angular';
import { TranslocoModule, TranslocoService } from '@ngneat/transloco';
import { CommonModule } from '@angular/common';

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
  @Output() wbsTagSelectionChanged = new EventEmitter<WbsNode>();
  // private readonly MULTIPLE_VALUES = 'Multiple Values';
  // private translocoService = inject(TranslocoService);

  readonly wbsTags = input([], { transform: this.trimValues });
  readonly noWbsTagsFoundText = input<string>('');
  //readonly selectedTagName = input<string>(undefined);
  readonly selectedTag = input<WbsNodeExtended>(undefined);

  searchText: WritableSignal<string> = signal('');

  // readonly selectedTag = computed<WbsNode>(() => {
  //   const tags = this.wbsTags();
  //   const tagName = this.selectedTagName();

  //   if (!tagName) {
  //     return { nodeName: '' } as WbsNode;
  //   }

  //   if (tagName === this.MULTIPLE_VALUES) {
  //     return { nodeName: this.translocoService.translate('workBreakdownStructure.multipleValues') } as WbsNode;
  //   }

  //   return tags.find((tag) => tag.nodeName === tagName) || ({ nodeName: tagName } as WbsNode);
  // });

  private readonly treeId = computed<string>(() => {
    if (!this.wbsTags()?.length) {
      return '';
    }
    return this.wbsTags()[0].treeId;
  });

  private readonly forestId = computed<string>(() => {
    if (!this.wbsTags()?.length) {
      return '';
    }
    return this.wbsTags()[0].forestId;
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

  onCloseNgSelect() {
    this.searchText.set('');
  }

  onTagChanged(selectedWbsTag: WbsNode) {
    let newSelection = selectedWbsTag;
    if (!selectedWbsTag) {
      newSelection = { nodeName: '', treeId: this.treeId(), forestId: this.forestId() } as WbsNode;
    }
    this.wbsTagSelectionChanged.emit(newSelection);
  }

  private trimValues(wbsNodes: WbsNode[]): WbsNode[] {
    return wbsNodes.map((tag) => ({
      ...tag,
      nodeName: tag.nodeName.trim(),
    }));
  }
}
