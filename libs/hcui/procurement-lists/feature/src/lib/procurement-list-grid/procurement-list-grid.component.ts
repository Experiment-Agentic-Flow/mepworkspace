import { EstimateLineItemService, FilterOptions, RequestOptions } from '@hcworkspace/hcui/estimate-takeoff/data-access';
import { Component, Input, OnDestroy, OnInit, ViewChild } from '@angular/core';
import DataSource from 'devextreme/data/data_source';
import { MEPGridComponent, MEPGridOptions } from '@hcworkspace/hcui/shared/ui';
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
  dataSource1: DataSource;
  isAlive = true;

  @Input() dataSource: DataSource;

  constructor(
    private stateService: StateService,
    private gridConfigFactory: ProcurementListGridConfigFactory
  ) {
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
  }

  ngOnDestroy() {
    this.isAlive = false;
  }

}
