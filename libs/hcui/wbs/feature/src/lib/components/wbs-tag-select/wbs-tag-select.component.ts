import { Component, OnInit, input } from '@angular/core';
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
export class WbsTagSelectComponent implements OnInit {
  readonly wbsInputTags = input<WbsNode[]>(undefined);
  readonly noWbsTagsFoundText = input<string>(undefined);

  selectedWbsTag: WbsNode;
  wbsTags: WbsNode[];
  searchText = '';

  ngOnInit(): void {
    this.wbsTags = this.wbsInputTags();
  }

  handleSearch(searchText) {
    this.searchText = searchText;
    this.filterItems(searchText);
  }

  clearSearch() {
    this.searchText = '';
    this.filterItems(this.searchText);
  }

  onCloseNgSelect() {
    this.clearSearch();
  }

  onTagChange(event: WbsNode) {
    if (event.nodeName) {
      this.selectedWbsTag = event;
    }
  }

  filterItems(searchText: string) {
    let sortedFiltered = [];
    const allWbsTags = this.wbsInputTags();
    if (allWbsTags && allWbsTags.length > 0) {
      if (searchText === '') {
        sortedFiltered = allWbsTags;
      } else {
        sortedFiltered = allWbsTags.filter((item) => item.nodeName.toLowerCase().includes(searchText.toLowerCase()));
      }
      sortedFiltered = sortedFiltered.sort((a, b) => (a.order > b.order ? 1 : a.order < b.order ? -1 : 0));
    }
    this.wbsTags = sortedFiltered;
  }
}
