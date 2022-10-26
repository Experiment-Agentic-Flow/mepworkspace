import { Component, EventEmitter, Input, OnInit, Output, Type, ViewChild } from '@angular/core';
import { DxDataGridComponent } from 'devextreme-angular';
import { ContentHostDirective } from '../../directives/content-host.directive';
import { GridColumn } from '../../interfaces/grid-column';
import { ResultsComponentConfig } from '../../interfaces/results-component-config';
import { ISearchResultsPanelComponent, PageChangeParams } from '../../interfaces/results-panel-component';

@Component({
  selector: 'mep-content-search-results',
  templateUrl: './results-grid.component.html',
  styleUrls: ['./results-grid.component.scss'],
})
export class ResultsGridComponent implements ISearchResultsPanelComponent, OnInit {
  @ViewChild('resultsGrid') dataGrid: DxDataGridComponent;

  @Input() config: ResultsComponentConfig;
  @Input() paginationMode: 'client' | 'server';
  @Input() pageSize: number;
  @Input() enableColumnFilter: boolean;
  @Input() showBeginYourSearchImage = true;
  @ViewChild(ContentHostDirective, { static: true }) templateHost: ContentHostDirective;

  private _selectedItems: string[];
  get selectedItems(): string[] {
    return this._selectedItems;
  }
  @Input() set selectedItems(items: string[]) {
    this._selectedItems = items;
    this.selectRows(items);
  }

  @Output() pageChanged: EventEmitter<PageChangeParams> = new EventEmitter();
  @Output() selectedItemsChanged: EventEmitter<string[]> = new EventEmitter();
  @Output() componentBusy: EventEmitter<boolean> = new EventEmitter();
  @Output() rowDblClicked: EventEmitter<any> = new EventEmitter();

  get pageIndex() {
    return this._pageIndex;
  }

  _pageIndex = 0;
  searchResults: any[] = [];
  gridTotalCount = 0;

  private isResettingPageIndex = false;

  constructor() {}

  ngOnInit(): void {
    this.loadCustomCellTemplates(this.config.columnDefinitions);
  }

  onRowDblClicked(_: any) {
    this.rowDblClicked.emit();
  }

  setSearchResults(results: any[] = []) {
    this.changePageIndex(0);

    this.emitComponentBusy(true);
    this.searchResults = [...results];
  }

  setPagedSearchResults(results: any[], pageNumber: number, totalCount: number) {
    this.changePageIndex(pageNumber - 1);

    if (this.searchResults.length > 0 || totalCount > 0) {
      this.emitComponentBusy(true);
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
      Object.keys(emptyItem).forEach((propertyName) => (emptyItem[propertyName] = null));
      paddedResults = Array.from(new Array(totalCount), () => ({
        ...emptyItem,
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
        this.emitComponentBusy(true);
      }
    }
  }

  selectedRowChanged(e: { selectedRowKeys: string[]; selectedRowsData: any[] }) {
    this._selectedItems = e.selectedRowKeys;
    this.selectedItemsChanged.emit(e.selectedRowKeys);
  }

  datasourceReady(event) {
    this.gridTotalCount = event.component.totalCount();
    this.emitComponentBusy(false);
  }

  private selectRows(keys: string[]) {
    if (this.dataGrid) {
      if (keys?.length > 0) {
        this.dataGrid.instance.selectRows(keys, false);
      } else {
        this.dataGrid.instance.clearSelection();
      }
    }
  }

  private emitComponentBusy(isBusy: boolean) {
    if (!this.showBeginYourSearchImage) {
      this.componentBusy.emit(isBusy);
    }
  }

  /**
   * Dynamically load any custom templates defined in the specified column options and set
   * the appropriate cellTemplate name to match that of the custom template.
   **/
  private loadCustomCellTemplates(columns: GridColumn[]) {
    const customCellTemplates: { templateName: string; component: Type<any> }[] = [];

    columns.forEach((column) => {
      if (column.customCellTemplate) {
        customCellTemplates.push(column.customCellTemplate);
      }
    });

    const templateViewContainerRef = this.templateHost.viewContainerRef;
    customCellTemplates.forEach((template) => {
      const component = templateViewContainerRef.createComponent(template.component);
    });
  }
}
