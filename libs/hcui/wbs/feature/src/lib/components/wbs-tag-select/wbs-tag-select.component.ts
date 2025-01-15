import { Component, computed, input, signal } from '@angular/core';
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
export class WbsTagSelectComponent {
  readonly wbsTags = input<WbsNode[]>([]);
  readonly noWbsTagsFoundText = input<string>('');

  selectedTag: WbsNode;
  searchText = signal('');

  filteredWbsTags = computed<WbsNode[]>(() => {
    const searchTerm = this.searchText()?.toLowerCase();
    return this.wbsTags().filter(tag => tag.nodeName.toLowerCase().includes(searchTerm))
      .map((tag) => ({
        ...tag,
        nodeName: tag.nodeName.trim(),
      }));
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
    if (event?.nodeName) {
      this.selectedTag = event;
    }
  }
}
