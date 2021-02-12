import { Component, Input, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { MEPGridComponent, MEPGridOptions } from '@hcworkspace/hcui/shared/ui';
import {
  EstimateLineItemSummaryService,
  PricedItem,
  SummaryFacade,
} from '@hcworkspace/hcui/summary/data-access';
import { TranslocoService } from '@ngneat/transloco';
import { takeWhile } from 'rxjs/operators';
import { StateService } from '../../application-services/state.service';
import { SummaryGridConfigFactory } from './configuration/summary-grid-config-factory';
import * as $ from 'jquery';
import { combineLatest } from 'rxjs';
import CustomStore from 'devextreme/data/custom_store';
import DataSource from 'devextreme/data/data_source';

type PricedItemField = keyof PricedItem;

@Component({
  selector: 'mep-summary-grid',
  templateUrl: './summary-grid.component.html',
  styleUrls: ['./summary-grid.component.scss'],
})
export class SummaryGridComponent implements OnDestroy, OnInit {
  groupByColumns: PricedItemField[] = [];
  @Input('groupByColumns') set setGroupByColumns(value: PricedItemField[]) {
    this.groupByColumns = value || [];
  }

  isAlive = true;
  gridOptions: MEPGridOptions;
  gridDataConfig: { store: CustomStore, dataSource: DataSource}

  @ViewChild(MEPGridComponent, { static: true }) mepGrid: MEPGridComponent;

  constructor(
    private stateService: StateService,
    private gridConfigFactory: SummaryGridConfigFactory,
    private translocoService: TranslocoService,
    private router: Router,
    private estimateLineItemSummaryService: EstimateLineItemSummaryService
  ) {
    this.stateService.contentViewType$.pipe(takeWhile(() => this.isAlive)).subscribe((viewType) => {
      this.gridOptions = this.gridConfigFactory.getGridOptions(viewType);
    });

    this.gridOptions.editing.mode = 'cell';
    this.gridOptions.scrolling.showScrollbar = 'onHover';
    this.gridOptions.sorting.mode = 'multiple';
    this.gridOptions.remoteOperations = true;

    this.gridOptions.onContentReady = (event) => {
      this.addNoDataText(event);
    };
    this.gridOptions.onEditorPreparing = (event) => this.onEditorPreparing(event);

    window.onresize = () => {
      this.addNoDataText({
        component: this.mepGrid.dxGrid.instance,
      });
    };
  }

  ngOnInit() {
    combineLatest([this.stateService.selectedEstimateId$, this.stateService.sessionToken$])
      .pipe(takeWhile(() => this.isAlive))
      .subscribe(([selectedEstimateId, sessionToken]) => {
        const dataConfig = this.estimateLineItemSummaryService.getDataSourceConfiguration(
          selectedEstimateId,
          sessionToken.accessToken
        );
        
        this.gridOptions.dataSource = dataConfig.dataSource;
        dataConfig.store.on('updating', this.storeUpdating);
      });
  }

  private addNoDataText(event: any) {
    const noDataSpan = $(event.component.element()).find('.dx-datagrid-nodata');

    if (noDataSpan.length > 0) {
      const replaceNoDataSpan = document.createElement('span');
      replaceNoDataSpan.id = 'noDataSpan';
      replaceNoDataSpan.append(`${this.translocoService.translate('newSummary.grid.noDataText1')} `);

      const takeoffLink = document.createElement('a');
      takeoffLink.id = 'noDataSpanTakeoffLink';
      takeoffLink.style.cursor = 'pointer';
      takeoffLink.style.fontWeight = 'bold';
      takeoffLink.href = 'javascript:;';
      takeoffLink.append(`${this.translocoService.translate('newSummary.grid.noDataTextNavigateLink')} `);
      takeoffLink.onclick = () => {
        this.router.navigate(['/takeoff']);
      };
      replaceNoDataSpan.append(takeoffLink);

      replaceNoDataSpan.append(`${this.translocoService.translate('newSummary.grid.noDataText2')}`);

      setTimeout(() => {
        noDataSpan.html(replaceNoDataSpan);
      }, 100);
    }
  }

  onEditorPreparing(e) {
    if (e.dataField === 'discountMultiplier' && e.row.data.price === 0) {
      e.component.cancelEditData();
    }
  }

  storeUpdating(key, update: any) {
    const updatePropertyName = Object.keys(update)[0];
    switch (updatePropertyName) {
      case "netPrice":
      case "labor":
        
    }
  }

  ngOnDestroy() {
    this.isAlive = false;
  }
}
