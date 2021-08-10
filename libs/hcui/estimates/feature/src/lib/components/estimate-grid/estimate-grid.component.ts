import ArrayStore from 'devextreme/data/array_store';
import { Component, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { MEPGridComponent, MEPGridOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import DataSource from 'devextreme/data/data_source';
import { EstimateGridConfig } from './configuration/estimate-grid-config';
import { takeWhile, withLatestFrom } from 'rxjs/operators';
import * as $ from 'jquery';
import { EstimatesFacade } from '@hcworkspace/hcui/estimates/data-access';

@Component({
  selector: 'mep-estimate-grid',
  templateUrl: './estimate-grid.component.html',
  styleUrls: ['./estimate-grid.component.scss'],
})
export class EstimateGridComponent implements OnInit, OnDestroy {
  isAlive = true;
  gridOptions: MEPGridOptions;
  estimates: DataSource;
  @ViewChild(MEPGridComponent) mepGrid: MEPGridComponent;

  constructor(private gridConfig: EstimateGridConfig, private estimatesFacade: EstimatesFacade) {
    this.gridOptions = this.gridConfig.options;
    this.createGridOptions();
  }

  ngOnInit(): void {
    this.estimatesFacade.allEstimates$
      .pipe(
        takeWhile(() => this.isAlive),
        withLatestFrom(this.estimatesFacade.loaded$)
      )
      .subscribe(([allEstimates, loaded]) => {
        if (loaded) {
          this.estimates = new DataSource({
            store: new ArrayStore({
              key: 'id',
              data: allEstimates,
            }),
          });
          this.gridOptions.dataSource = this.estimates;
        }
      });
  }
  private createGridOptions() {
    this.gridOptions.scrolling.showScrollbar = 'onHover';
    this.gridOptions.remoteOperations = false;
    this.gridOptions.scrolling.rowRenderingMode = 'virtual';
    this.gridOptions.scrolling.mode = 'virtual';
    this.gridOptions.editing.mode = 'cell';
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
