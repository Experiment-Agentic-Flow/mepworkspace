import { Component, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { DirectCostsService, FilterOptions, RequestOptions } from '@hcworkspace/hcui/direct-costs/data-access';
import { MEPGridComponent, MEPGridOptions } from '@hcworkspace/hcui/shared/ui';
import DataSource from 'devextreme/data/data_source';
import { takeWhile } from 'rxjs/operators';
import { StateService } from '../application-services/state.service';
import { DirectCostsGridConfig } from './configuration/direct-costs-grid-config';
import * as $ from 'jquery';

@Component({
  selector: 'mep-direct-costs-grid',
  templateUrl: './direct-costs-grid.component.html',
  styleUrls: ['./direct-costs-grid.component.scss'],
})
export class DirectCostsGridComponent implements OnInit, OnDestroy {
  isAlive = true;
  gridOptions: MEPGridOptions;
  directCost: DataSource;
  @ViewChild(MEPGridComponent) mepGrid: MEPGridComponent;

  constructor(
    private gridConfig: DirectCostsGridConfig,
    private directCostService: DirectCostsService,
    private stateService: StateService
  ) {
    this.gridOptions = this.gridConfig.options;
    this.createGridOptions();
  }

  ngOnInit(): void {
    this.stateService.accessToken$.pipe(takeWhile(() => this.isAlive)).subscribe((accessToken) => {
      this.directCost = this.directCostService.loadItems(this.directCost, accessToken);
      this.gridOptions.dataSource = this.directCost;
    });
  }

  private createGridOptions() {
    this.gridOptions.scrolling.showScrollbar = 'onHover';
    this.gridOptions.remoteOperations = true;
    this.gridOptions.scrolling.rowRenderingMode = 'virtual';
    this.gridOptions.scrolling.mode = 'virtual';
    this.gridOptions.paging.pageSize = 100;

    this.gridOptions.onContentReady = (event) => {
      this.addNoDataText(event);
    };
  }

  private addNoDataText(event: any) {
    const noDataSpan = $(event.component.element()).find('.dx-datagrid-nodata');
    if (noDataSpan.length > 0) {
      const noDataContainer = $('#noDataContainer');

      setTimeout(() => {
        noDataSpan.html(noDataContainer.html());
      }, 100);
    }
  }

  ngOnDestroy() {
    this.isAlive = false;
  }
}
