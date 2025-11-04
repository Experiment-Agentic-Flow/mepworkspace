import { Component, effect, input, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { MEPGridOptions, MEPGridComponent } from '@hcworkspace/shared/user-interface/mep-grid';
import { cloneDeep } from 'lodash';
import { Subject } from 'rxjs';
import { SearchResultsAssemblyDetailGridConfig } from './configuration/search-results-assembly-detail-grid.config';
import { SearchResultsAssemblyDetailGridColumnDefinition } from './configuration/search-results-assembly-detail-grid-column-definition';

@Component({
  selector: 'mep-search-results-master-details-grid',
  templateUrl: './search-results-master-details-grid.component.html',
  styleUrl: './search-results-master-details-grid.component.scss',
  providers: [SearchResultsAssemblyDetailGridColumnDefinition, SearchResultsAssemblyDetailGridConfig],
  standalone: false,
})
export class SearchResultsMasterDetailsGridComponent implements OnInit, OnDestroy {
  @ViewChild(MEPGridComponent, { static: true }) masterDetailsGrid: MEPGridComponent;
  assemblyCategory = input<string>();
  details = input<any[]>([]);

  unsubscribe$ = new Subject<void>();
  gridOptions: MEPGridOptions;

  constructor(private gridConfig: SearchResultsAssemblyDetailGridConfig) {
    effect(() => {
      if (this.gridOptions) {
        this.gridOptions.dataSource = this.details();
        this.refreshGrid();
      }
    });
  }

  ngOnInit(): void {
    const options = this.gridConfig.getGridOptions(this.assemblyCategory());
    this.gridOptions = cloneDeep(options);
    this.createGridOptions();
  }

  refreshGrid() {
    this.masterDetailsGrid?.dxGrid?.instance.refresh();
  }

  private createGridOptions() {
    this.gridOptions.editing.mode = 'cell';
    this.gridOptions.scrolling.showScrollbar = 'onHover';
    this.gridOptions.remoteOperations = false;
    this.gridOptions.scrolling.rowRenderingMode = 'virtual';
    this.gridOptions.scrolling.mode = 'virtual';
    this.gridOptions.paging.pageSize = 100;
    this.gridOptions.allowColumnReordering = false;
    this.gridOptions.filterRow.showOperationChooser = true;
    this.gridOptions.selection.showRowSelector = false;
    this.gridOptions.toolbarOptions.visible = false;
  }

  ngOnDestroy() {
    this.unsubscribe$.next();
  }
}
