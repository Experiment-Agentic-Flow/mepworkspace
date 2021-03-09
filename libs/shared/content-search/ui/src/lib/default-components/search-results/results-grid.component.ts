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
  @ViewChild('resultsGrid') dataGrid: DxDataGridComponent;

  @Input() config: ResultsComponentConfig;
  @Input() paginationMode: 'client' | 'server';
  @Input() pageSize: number;
  @Input() enableColumnFilter: boolean;

  @Output() pageChanged: EventEmitter<PageChangeParams> = new EventEmitter();
  @Output() selectionChanged: EventEmitter<string[]> = new EventEmitter();
  @Output() componentBusy: EventEmitter<boolean> = new EventEmitter();

  get pageIndex() {
    return this._pageIndex;
  }

  _pageIndex = 0;
  searchResults: any[] = [];
  gridTotalCount = 0;

  private isResettingPageIndex = false;

  constructor() {}

  ngOnInit(): void {}

  setSearchResults(results: any[] = []) {
    this.changePageIndex(0);

    this.componentBusy.emit(true);
    this.searchResults = [...results];
  }

  setPagedSearchResults(results: any[], pageNumber: number, totalCount: number) {
    this.changePageIndex(pageNumber - 1);

    if (this.searchResults.length > 0 || totalCount > 0) {
      this.componentBusy.emit(true);
    }

    this.formPagedSearchResults(results, totalCount);
  }

  //Specific to devextreme grid. When the datasource changes grid's pageIndex not changing automatically
  private changePageIndex(pageIndex: number) {
    if (this.pageIndex !== pageIndex) {
      this._pageIndex = pageIndex;
      this.isResettingPageIndex = true;
    }
  }

  private formPagedSearchResults(searchResults: any[] = [], totalCount: number) {
    let paddedResults = [];
    if (totalCount > 0 && searchResults.length > 0) {
      const emptyItem = { ...searchResults[0] };
      Object.keys(emptyItem).forEach(propertyName => (emptyItem[propertyName] = null));
      paddedResults = Array.from(new Array(totalCount), () => ({
        ...emptyItem
      }));
      paddedResults.splice(this.pageIndex * this.pageSize, this.pageSize, ...searchResults.slice(0, this.pageSize));
    }

    this.searchResults = [...paddedResults];
  }

  showPager() {
    return this.gridTotalCount > this.pageSize;
  }

  gridOptionChanged(event) {
    if (this.paginationMode === 'server') {
      if (event.fullName === 'paging.pageIndex') {
        if (!this.isResettingPageIndex) {
          this._pageIndex = this.dataGrid.instance.pageIndex();
          this.pageChanged.emit({ pageNumber: this.pageIndex + 1, pageSize: this.pageSize });
        }

        this.isResettingPageIndex = false;
      }
    } else {
      if (
        event.fullName === 'paging.pageIndex' ||
        (event.name === 'columns' &&
          (event.fullName.split('.')[1] === 'sortOrder' || event.fullName.split('.')[1] === 'filterValues'))
      ) {
        this.componentBusy.emit(true);
      }
    }
  }

  selectedItemsChanged(e: { selectedRowKeys: string[]; selectedRowsData: any[] }) {
    this.selectionChanged.emit(e.selectedRowKeys);
  }

  datasourceReady(event) {
    this.gridTotalCount = event.component.totalCount();
    this.componentBusy.emit(false);
  }

  deselectRow() {
    const keys = this.dataGrid.instance.getSelectedRowKeys();
    this.dataGrid.instance.deselectRows(keys);
  }
}
