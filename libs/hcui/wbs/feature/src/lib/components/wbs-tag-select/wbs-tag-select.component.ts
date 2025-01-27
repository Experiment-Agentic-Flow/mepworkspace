import { CommonModule } from '@angular/common';
import { Component, computed, inject, input, signal, viewChild, WritableSignal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { WbsFacade } from '@hcworkspace/hcui/wbs/data-access';
import { WbsNode } from '@hcworkspace/hcui/wbs/model';
import { NgSelectComponent, NgSelectModule } from '@ng-select/ng-select';
import { TranslocoModule } from '@ngneat/transloco';
import { DxTemplateModule, DxTooltipModule } from 'devextreme-angular';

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

  private wbsFacade = inject(WbsFacade);
  readonly wbsTags = input([], { transform: this.trimValues });
  readonly noWbsTagsFoundText = input<string>('');

  searchText: WritableSignal<string> = signal('');
  selectedTag: WbsNode;


  filteredWbsTags = computed<WbsNode[]>(() => {
    const searchTerm = this.searchText()?.toLowerCase();
    return this.wbsTags().filter(tag => tag.nodeName.toLowerCase().includes(searchTerm))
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

  onTagChanged(event: WbsNode) {
    //null or undefined check is needed because event id fired with undefined when clearing selected value with ng-select control default clear button
    //'event.nodeName' is used to check if event is WbsNode because event with different type than WbsNode is also fired when selection is changed from filtered list
    if (event?.nodeName) {
      this.selectedTag = event;
    }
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
