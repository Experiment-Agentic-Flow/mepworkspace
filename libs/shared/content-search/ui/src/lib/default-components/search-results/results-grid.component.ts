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
  @Input() searchResults: any[] = [];
  @Input() pageSize: number;

  @Output() pageChanged: EventEmitter<PageChangeParams> = new EventEmitter();
  @Output() selectionChanged: EventEmitter<string[]> = new EventEmitter();

  constructor() { }

  ngOnInit(): void {
  }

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
