import { Component, effect, input, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { MEPGridOptions, MEPGridComponent, SharedUserInterfaceMepGridModule } from '@hcworkspace/shared/user-interface/mep-grid';
import { cloneDeep } from 'lodash';
import { Subject } from 'rxjs';

@Component({
  selector: 'mep-search-result-details-grid',
  templateUrl: './search-result-details-grid.component.html',
  styleUrl: './search-result-details-grid.component.scss',
  imports: [SharedUserInterfaceMepGridModule],
})
export class SearchResultDetailsGridComponent implements OnInit, OnDestroy {
  @ViewChild(MEPGridComponent, { static: true }) detailsGrid: MEPGridComponent;
  details = input<any[]>([]);
  resultId = input<string>();
  detailsGridOptions = input<MEPGridOptions>();

  unsubscribe$ = new Subject<void>();
  gridOptions: MEPGridOptions;

  constructor() {
    effect(() => {
      if (this.gridOptions) {
        this.gridOptions.dataSource = this.details().find((detail) => detail.id === this.resultId())?.items ?? [];
        this.refreshGrid();
      }
    });
  }

  ngOnInit(): void {
    this.gridOptions = cloneDeep(this.detailsGridOptions());
    this.createGridOptions();
  }

  refreshGrid() {
    this.detailsGrid?.dxGrid?.instance.refresh();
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
