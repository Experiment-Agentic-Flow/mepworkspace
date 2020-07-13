import { Component, Input, OnInit, EventEmitter, ViewChild, Output } from '@angular/core';
import { ISearchResultsPanelComponent, PageChangeParams } from '../../interfaces/results-panel-component';
import { ResultsComponentConfig } from '../../interfaces/results-component-config';
import { DxDataGridComponent } from 'devextreme-angular';

@Component({
  selector: 'mep-content-search-results',
  templateUrl: './results-grid.component.html',
  styleUrls: ['./results-grid.component.scss']
})
export class ResultsGridComponent implements ISearchResultsPanelComponent, OnInit {
  @ViewChild('resultsGrid', { static: false }) dataGrid: DxDataGridComponent;

  @Input() config: ResultsComponentConfig;
  private _searchResults: any[] = [];
  get searchResults() {
    return this._searchResults;
  }
  @Input() set searchResults(value: any[]) {
    if (value) {
      this.formSearchResults(value);
    }
  }
  @Input() pageSize: number;
  @Input() totalCount: number;
  @Input() set pageNumber(value: number) {
    const pageIndex = value - 1;
    if (this.pageIndex !== pageIndex) {
      this.pageIndex = pageIndex;
      this.isPageChanged = true;
    }
  }
  @Input() paginationMode: 'client' | 'server';

  @Output() pageChanged: EventEmitter<PageChangeParams> = new EventEmitter();
  @Output() selectionChanged: EventEmitter<string[]> = new EventEmitter();

  pageIndex = 0;
  private isPageChanged = false;

  constructor() {}

  ngOnInit(): void {}

  showPager() {
    return this.searchResults.length > this.pageSize;
  }

  gridOptionChanged(event) {
    if (event.fullName === 'paging.pageIndex') {
      const pageIndex = this.dataGrid.instance.pageIndex();
      this.pageChanged.emit({ pageNumber: pageIndex + 1, pageSize: this.pageSize });
    }
  }

  selectedItemsChanged(e: { selectedRowKeys: string[], selectedRowsData: any[] }) {
    this.selectionChanged.emit(e.selectedRowKeys);
  }
}
