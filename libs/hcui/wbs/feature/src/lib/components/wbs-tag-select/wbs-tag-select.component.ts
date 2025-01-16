import { Component, computed, input, OnChanges, signal, SimpleChanges, WritableSignal } from '@angular/core';
import { NgSelectComponent, NgSelectModule } from '@ng-select/ng-select';
import { FormsModule } from '@angular/forms';
import { WbsNode } from '@hcworkspace/hcui/wbs/model';
import { DxTemplateModule, DxTooltipModule } from 'devextreme-angular';
import { TranslocoModule } from '@ngneat/transloco';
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
export class WbsTagSelectComponent implements OnChanges {
  readonly wbsTags = input([], { transform: this.trimValues });
  readonly noWbsTagsFoundText = input<string>('');
  readonly selectedTagName = input<string>('');

  searchText: WritableSignal<string> = signal('');
  selectedTag: WbsNode;
  

  ngOnChanges(changes: SimpleChanges): void {
    const { selectedTagName } = changes;
    if (selectedTagName) {
      this.selectedTag =
        this.wbsTags().find((tag) => tag.nodeName === this.selectedTagName()) ||
        ({ nodeName: this.selectedTagName() } as WbsNode);
    }
  }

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

  onTagChanged(event: WbsNode) {
    //null or undefined check is needed because event id fired with undefined when clearing selected value with ng-select control default clear button
    //'event.nodeName' is used to check if event is WbsNode because event with different type than WbsNode is also fired when selection is changed from filtered list
    if (event?.nodeName) {
      this.selectedTag = event;
    }
  }

  private trimValues(wbsNodes: WbsNode[]): WbsNode[] {
    return wbsNodes.map((tag) => ({
      ...tag,
      nodeName: tag.nodeName.trim(),
    }));
  }
}
