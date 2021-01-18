import { Component, Input, OnDestroy, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { defaultEditorPreparing, DxLookupOptions, MEPGridComponent, MEPGridOptions } from '@hcworkspace/hcui/shared/ui';
import { PricedItem, SummaryFacade, Vendor } from '@hcworkspace/hcui/summary/data-access';
import { TranslocoService } from '@ngneat/transloco';
import ArrayStore from 'devextreme/data/array_store';
import DataSource from 'devextreme/data/data_source';
import { delayWhen, filter, map, takeWhile } from 'rxjs/operators';
import { StateService } from '../../application-services/state.service';
import { SummaryGridConfigFactory } from './configuration/summary-grid-config-factory';
import { PricedItemViewModel } from '../priced-items/priced-item.view-model';
import * as $ from 'jquery';
import { BehaviorSubject } from 'rxjs';

type PricedItemField = keyof PricedItem;

@Component({
  selector: 'mep-summary-grid',
  templateUrl: './summary-grid.component.html',
  styleUrls: ['./summary-grid.component.scss']
})
export class SummaryGridComponent implements OnDestroy {
  groupByColumns: PricedItemField[] = [];
  @Input('groupByColumns') set setGroupByColumns(value: PricedItemField[]) {
    this.groupByColumns = value || [];
    this.buildDataSource();
  }

  isAlive = true;
  gridOptions: MEPGridOptions;

  @ViewChild(MEPGridComponent, { static: true }) mepGrid: MEPGridComponent;
  private readonly keyFieldName = 'id';
  private isUpdating$ = new BehaviorSubject(false);
  private vendorList = Array<Vendor>();
  private pricedItems: PricedItem[] = [];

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

    this.gridOptions.editing.mode = 'cell';
    this.gridOptions.scrolling.showScrollbar = 'onHover';
    this.gridOptions.onContentReady = event => {
      this.addNoDataText(event);
    };
    this.gridOptions.onEditorPreparing = event => this.onEditorPreparing(event);

    this.summaryFacade.pricedItems$
      .pipe(
        delayWhen(() => this.isUpdating$.pipe(filter(inProgress => !inProgress))),
        takeWhile(() => this.isAlive)
      )
      .subscribe(pricedItems => {
        this.pricedItems = pricedItems;
        this.buildDataSource();
      });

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

  private buildDataSource() {
    const rolledUpItems = this.itemRollUp(this.pricedItems, 'fittingId', 'size', ...this.groupByColumns);
    this.gridOptions.dataSource = new DataSource({
      store: new ArrayStore({
        data: rolledUpItems,
        key: this.keyFieldName,
        onUpdating: (key, update) => {
          this.dataSourceUpdating(update, rolledUpItems.find(x => x.id === key));
        }
      })
    });
  }

  private itemRollUp = (items: PricedItem[], ...keys: PricedItemField[]) => {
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

  dataSourceUpdating(update, pricedItem: PricedItemViewModel) {
    this.isUpdating$.next(true);

    const updatePropertyName = Object.keys(update)[0];
    const updateValue = Object.values<number>(update)[0];
    const updateValueString = Object.values<string>(update)[0];

    switch (updatePropertyName) {
      case 'discountMultiplier': {
        this.summaryFacade.updatePricedItemDiscountMultiplier(pricedItem.getItemIds(), updateValue);
        break;
      }
      case 'netPrice': {
        this.summaryFacade.updatePricedItemNetPrice(pricedItem.getItemIds(), updateValue);
        break;
      }
      case 'laborHours': {
        this.summaryFacade.updatePricedItemLaborHours(pricedItem.getItemIds(), updateValue);
        break;
      }
      case 'vendor': {
        this.summaryFacade.updatePricedItemVendor(pricedItem.getItemIds(), updateValueString);
        break;
      }
    }
    this.summaryFacade.saveSummary();

    this.isUpdating$.next(false);
  }

  onEditorPreparing(e) {
    if (e.dataField === 'discountMultiplier' && e.row.data.price === 0) {
      e.component.cancelEditData();
    } else {
      defaultEditorPreparing(e);
    }
  }

  ngOnDestroy() {
    this.isAlive = false;
  }
}
