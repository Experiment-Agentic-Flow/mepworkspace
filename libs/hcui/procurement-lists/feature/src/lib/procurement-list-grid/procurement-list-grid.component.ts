import { Component, EventEmitter, Input, OnDestroy, OnInit, Output, ViewChild } from '@angular/core';
import DataSource from 'devextreme/data/data_source';
import { createSelectionOptions, MEPGridOptions } from '@hcworkspace/hcui/shared/ui';
import { StateService } from '../application-services/state.service';
import { takeWhile } from 'rxjs/operators';
import { ProcurementListGridConfigFactory } from './configuration/procurement-list-grid-config-factory';

@Component({
  selector: 'mep-procurement-list-grid',
  templateUrl: './procurement-list-grid.component.html',
  styleUrls: ['./procurement-list-grid.component.scss'],
})
export class ProcurementListGridComponent implements OnInit, OnDestroy {
  gridOptions: MEPGridOptions;
  isAlive = true;

  @Input() dataSource: DataSource;
  @Output() numberOfSelectedItems: EventEmitter<number> = new EventEmitter();

  constructor(private stateService: StateService, private gridConfigFactory: ProcurementListGridConfigFactory) {
    this.stateService.contentViewType$.pipe(takeWhile(() => this.isAlive)).subscribe((viewType) => {
      this.gridOptions = this.gridConfigFactory.getGridOptions(viewType);
      this.createGridOptions();
    });
  }

  ngOnInit(): void {
    this.gridOptions.dataSource = this.dataSource;
  }

  createGridOptions() {
    this.gridOptions.remoteOperations = true;
    this.gridOptions.scrolling.showScrollbar = 'onHover';
    this.gridOptions.scrolling.rowRenderingMode = 'virtual';
    this.gridOptions.scrolling.mode = 'virtual';
    this.gridOptions.paging.pageSize = 100;
    this.gridOptions.selection = createSelectionOptions({
      mode: 'multiple',
      showCheckBoxesMode: 'always',
      allowSelectAll: true,
    });
    this.gridOptions.onSelectionChanged = this.onSelectionChanged;
  }

  private onSelectionChanged = (event) => {
    this.numberOfSelectedItems.emit(event.selectedRowsData.length);
  };

  ngOnDestroy() {
    this.isAlive = false;
  }
}
