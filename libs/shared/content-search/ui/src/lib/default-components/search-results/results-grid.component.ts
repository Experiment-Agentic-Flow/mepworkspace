import { Component, Input, OnInit, EventEmitter, ViewChild } from '@angular/core';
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
  @Input() searchResults: any[] = [];

  changePage: EventEmitter<PageChangeParams> = new EventEmitter();

  pageSize: number;

  constructor() { }

  ngOnInit(): void {
    this.pageSize = this.config.pageSize || 7;
  }

  showPager() {
    return this.searchResults.length > this.pageSize;
  }

  onOptionChanged(event) {
    if (event.fullName === 'paging.pageIndex') {
      const pageIndex = this.dataGrid.instance.pageIndex();
      this.changePage.emit({ pageNumber: pageIndex + 1, pageSize: this.pageSize });
    }
  }
}
