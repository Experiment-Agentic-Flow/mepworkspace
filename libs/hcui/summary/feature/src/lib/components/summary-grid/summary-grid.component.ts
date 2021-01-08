import { Component, Input, OnDestroy, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { DxLookupOptions, MEPGridComponent, MEPGridOptions } from '@hcworkspace/hcui/shared/ui';
import { PricedItem, SummaryFacade, Vendor } from '@hcworkspace/hcui/summary/data-access';
import { TranslocoService } from '@ngneat/transloco';
import ArrayStore from 'devextreme/data/array_store';
import DataSource from 'devextreme/data/data_source';
import { map, takeWhile } from 'rxjs/operators';
import { StateService } from '../../application-services/state.service';
import { SummaryGridConfigFactory } from './configuration/summary-grid-config-factory';
import { PricedItemViewModel } from '../priced-items/priced-item.view-model';
import * as $ from 'jquery';

@Component({
  selector: 'mep-summary-grid',
  templateUrl: './summary-grid.component.html',
  styleUrls: ['./summary-grid.component.scss']
})
export class SummaryGridComponent implements OnDestroy {
  @Input() set columnGroupingDataFields(columnGroupingDataFields: string[]) {
    //!!!
    console.log('summary-grid.component > set groupingIds');
    console.dir(columnGroupingDataFields);

    this._columnGroupingDataFields = columnGroupingDataFields;
  }
  get groupingIds() {
    return this._columnGroupingDataFields;
  }

  isAlive = true;
  gridOptions: MEPGridOptions;
  _columnGroupingDataFields: string[] = [];

  @ViewChild(MEPGridComponent, { static: true }) mepGrid: MEPGridComponent;
  private readonly keyFieldName = 'id';

  constructor(
    private stateService: StateService,
    private gridConfigFactory: SummaryGridConfigFactory,
    private summaryFacade: SummaryFacade,
    private translocoService: TranslocoService,
    private router: Router
  ) {
    this.stateService.contentViewType$.pipe(takeWhile(() => this.isAlive)).subscribe(viewType => {
      this.gridOptions = this.gridConfigFactory.getGridOptions(viewType);
    });

    //Temporarily disabling the editing for the grid. Will remove it in future stories
    this.gridOptions.editing.allowUpdating = false;

    this.gridOptions.scrolling.showScrollbar = 'onHover';
    this.gridOptions.onContentReady = event => {
      this.addNoDataText(event);
    };

    this.summaryFacade.pricedItems$
      .pipe(
        takeWhile(() => this.isAlive),
        map(items => {
          const rolledUpItems = this.itemRollUp(items, 'fittingId', 'size');
          return new DataSource({
            store: new ArrayStore({
              data: rolledUpItems,
              key: this.keyFieldName
            })
          });
        })
      )
      .subscribe(dataSource => {
        this.gridOptions.dataSource = dataSource;
      });

    this.summaryFacade.vendors$.pipe(takeWhile(() => this.isAlive)).subscribe(v => {
      const vendors = v || new Array<Vendor>();
      const vendorColumn = this.gridOptions.columns.find(column => column.dataField === 'vendor');
      vendorColumn.lookup = <DxLookupOptions>{
        dataSource: vendors,
        displayExpr: 'vendor',
        valueExpr: 'vendor'
      };
    });

    window.onresize = () => {
      this.addNoDataText({
        component: this.mepGrid.dxGrid.instance
      });
    };
  }

  private itemRollUp = <k extends keyof PricedItem>(items: PricedItem[], ...keys: k[]) => {
    const modelMap: { [key: string]: PricedItemViewModel } = {};
    items.forEach(item => {
      const mapKey = keys.reduce((key, rollUpKey) => (key += item[rollUpKey]), '');
      modelMap[mapKey] = modelMap[mapKey] || new PricedItemViewModel();
      modelMap[mapKey].addItem(item);
    });
    return Object.values(modelMap);
  };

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

  ngOnDestroy() {
    this.isAlive = false;
  }
}
