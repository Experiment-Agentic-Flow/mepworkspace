import { Component, Input, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { DxLookupOptions, MEPGridComponent, MEPGridOptions } from '@hcworkspace/hcui/shared/ui';
import { aspNetOptions, AspNetOptionsService, PricedItem, SummaryFacade, Vendor } from '@hcworkspace/hcui/summary/data-access';
import { TranslocoService } from '@ngneat/transloco';
import DataSource from 'devextreme/data/data_source';
import { takeWhile } from 'rxjs/operators';
import { StateService } from '../../application-services/state.service';
import { SummaryGridConfigFactory } from './configuration/summary-grid-config-factory';
import * as $ from 'jquery';
import { BehaviorSubject, combineLatest } from 'rxjs';
import * as AspNetData from 'devextreme-aspnet-data-nojquery';

type PricedItemField = keyof PricedItem;

@Component({
  selector: 'mep-summary-grid',
  templateUrl: './summary-grid.component.html',
  styleUrls: ['./summary-grid.component.scss']
})
export class SummaryGridComponent implements OnDestroy, OnInit {
  groupByColumns: PricedItemField[] = [];  
  @Input('groupByColumns') set setGroupByColumns(value: PricedItemField[]) {
    this.groupByColumns = value || [];
  }

  isAlive = true;
  gridOptions: MEPGridOptions;

  @ViewChild(MEPGridComponent, { static: true }) mepGrid: MEPGridComponent;
  private readonly keyFieldName = 'id';
  private isUpdating$ = new BehaviorSubject(false);
  private vendorList = Array<Vendor>();

  constructor(
    private stateService: StateService,
    private gridConfigFactory: SummaryGridConfigFactory,
    private summaryFacade: SummaryFacade,
    private translocoService: TranslocoService,
    private router: Router,
    private aspNetOptionsService: AspNetOptionsService
  ) {
    this.stateService.contentViewType$.pipe(takeWhile(() => this.isAlive)).subscribe(viewType => {
      this.gridOptions = this.gridConfigFactory.getGridOptions(viewType);
    });

    this.gridOptions.editing.mode = 'cell';
    this.gridOptions.scrolling.showScrollbar = 'onHover';
    this.gridOptions.sorting.mode = 'multiple';

    this.gridOptions.onContentReady = event => {
      this.addNoDataText(event);
    };
    this.gridOptions.onEditorPreparing = event => this.onEditorPreparing(event);

    this.summaryFacade.vendors$.pipe(takeWhile(() => this.isAlive)).subscribe(v => {
      this.vendorList = v || new Array<Vendor>();
      const vendorColumn = this.gridOptions.columns.find(column => column.dataField === 'vendor');
      vendorColumn.lookup = <DxLookupOptions>{
        dataSource: this.vendorList,
        displayExpr: 'vendor',
        valueExpr: 'vendor'
      };
      vendorColumn.editorOptions = {
        placeholder: 'Enter or Select',
        acceptCustomValue: true,
        onCustomItemCreating: args => {
          const newItem: Vendor = { vendor: args.text };
          this.vendorList.unshift(newItem);
          return newItem;
        }
      };
    });

    window.onresize = () => {
      this.addNoDataText({
        component: this.mepGrid.dxGrid.instance
      });
    };
  }

  ngOnInit() {
    combineLatest([this.stateService.selectedEstimateId$, this.stateService.sessionToken$])
      .pipe(takeWhile(() => this.isAlive))
      .subscribe(([selectedEstimateId, sessionToken]) => {
        const options: aspNetOptions = this.aspNetOptionsService.getOptions(sessionToken.accessToken);
        const store = AspNetData.createStore(options);

        this.gridOptions.dataSource = new DataSource({
          store: store,
          filter: [['estimateId', '=', selectedEstimateId]]
        });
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

  ngOnDestroy() {
    this.isAlive = false;
  }
}
