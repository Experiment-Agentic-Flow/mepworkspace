import { Component, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { DirectCostsFacade } from '@hcworkspace/hcui/direct-costs/data-access';
import { MEPGridComponent, MEPGridOptions } from '@hcworkspace/hcui/shared/ui';
import DataSource from 'devextreme/data/data_source';
import { takeWhile } from 'rxjs/operators';
import { DirectCostsGridConfig } from './configuration/direct-costs-grid-config';
import * as $ from 'jquery';
import ArrayStore from 'devextreme/data/array_store';

@Component({
  selector: 'mep-direct-costs-grid',
  templateUrl: './direct-costs-grid.component.html',
  styleUrls: ['./direct-costs-grid.component.scss'],
})
export class DirectCostsGridComponent implements OnInit, OnDestroy {
  isAlive = true;
  gridOptions: MEPGridOptions;
  directCosts: DataSource;
  @ViewChild(MEPGridComponent) mepGrid: MEPGridComponent;

  constructor(private gridConfig: DirectCostsGridConfig, private directCostsFacade: DirectCostsFacade) {
    this.gridOptions = this.gridConfig.options;
    this.createGridOptions();
  }

  ngOnInit(): void {
    this.directCostsFacade.directCostsLoaded$.pipe(takeWhile(() => this.isAlive)).subscribe((directCostList) => {
      debugger;
      this.directCosts = new DataSource({
        store: new ArrayStore({
          key: 'id',
          data: directCostList,
        }),
      });
      this.gridOptions.dataSource = this.directCosts;
    });
  }

  private createGridOptions() {
    this.gridOptions.scrolling.showScrollbar = 'onHover';
    this.gridOptions.remoteOperations = false;
    this.gridOptions.scrolling.rowRenderingMode = 'virtual';
    this.gridOptions.scrolling.mode = 'virtual';
    this.gridOptions.editing.mode = 'cell';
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
