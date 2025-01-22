import { Component, computed, inject, input, signal, ViewChild, WritableSignal } from '@angular/core';
import { NgSelectComponent, NgSelectModule } from '@ng-select/ng-select';
import { FormsModule } from '@angular/forms';
import { WbsNode } from '@hcworkspace/hcui/wbs/model';
import { DxTemplateModule, DxTooltipModule } from 'devextreme-angular';
import { TranslocoModule } from '@ngneat/transloco';
import { CommonModule } from '@angular/common';
import { HcuiWbsApi } from '@hcworkspace/hcui/wbs/api';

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
  @ViewChild(NgSelectComponent) ngSelect: NgSelectComponent;

  private wbsApi = inject(HcuiWbsApi);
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
    this.wbsApi.isCreateWbsTagPopupVisible.set(true);
    this.ngSelect.close();
  }

  private trimValues(wbsNodes: WbsNode[]): WbsNode[] {
    return wbsNodes.map((tag) => ({
      ...tag,
      nodeName: tag.nodeName.trim(),
    }));
  }
}
