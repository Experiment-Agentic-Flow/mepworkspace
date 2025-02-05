import { Component, computed, inject, input, OnDestroy, signal, viewChild, WritableSignal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { WbsFacade } from '@hcworkspace/hcui/wbs/data-access';
import { WbsNode } from '@hcworkspace/hcui/wbs/model';
import { NgSelectComponent, NgSelectModule } from '@ng-select/ng-select';
import { DxTemplateModule, DxTooltipModule } from 'devextreme-angular';
import { TranslocoModule, TranslocoService } from '@ngneat/transloco';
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
export class WbsTagSelectComponent{

  ngSelect = viewChild<NgSelectComponent>('ngSelect');

  private readonly MULTIPLE_VALUES = 'Multiple Values';
  private translocoService = inject(TranslocoService);
  private wbsFacade = inject(WbsFacade);
  readonly wbsTags = input([], { transform: this.trimValues });

  readonly noWbsTagsFoundText = input<string>('');
  readonly selectedTagName = input<string>(undefined);
  readonly categoryWbsTag = input<string>('');

  searchText: WritableSignal<string> = signal('');

  readonly selectedTag = computed<WbsNode>(() => {
    const tags = this.wbsTags();
    const tagName = this.selectedTagName();

    if (!tagName) {
      return { nodeName: '' } as WbsNode;
    }

    if (tagName === this.MULTIPLE_VALUES) {
      return { nodeName: this.translocoService.translate('workBreakdownStructure.multipleValues') } as WbsNode;
    }

    return tags.find((tag) => tag.nodeName === tagName) || ({ nodeName: tagName } as WbsNode);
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

  onTagChanged(event: WbsNode) { }

  onCreateNewTagClick() {
    this.wbsFacade.isCreateWbsTagPopupVisible.set(true);
    this.wbsFacade.categoryWbsTagName.set(this.categoryWbsTag());
    this.ngSelect().close();
  }

  private trimValues(wbsNodes: WbsNode[]): WbsNode[] {
    return wbsNodes.map((tag) => ({
      ...tag,
      nodeName: tag.nodeName.trim(),
    }));
  }
}
