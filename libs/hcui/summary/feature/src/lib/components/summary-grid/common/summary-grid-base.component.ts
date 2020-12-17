import { OnDestroy, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { DxLookupOptions, MEPGridComponent, MEPGridOptions } from '@hcworkspace/hcui/shared/ui';
import { PricedItem, SummaryFacade, Vendor } from '@hcworkspace/hcui/summary/data-access';
import { TranslocoService } from '@ngneat/transloco';
import ArrayStore from 'devextreme/data/array_store';
import DataSource from 'devextreme/data/data_source';
import { map, takeWhile } from 'rxjs/operators';
import { PricedItemViewModel } from '../../priced-items/priced-item.view-model';

import * as $ from 'jquery';

type PricedItemField = keyof PricedItem;

/**
 * Base component to handle common actions across all grid view types
 **/
export abstract class SummaryGridBaseComponent implements OnDestroy {
  @ViewChild(MEPGridComponent, { static: true }) mepGrid: MEPGridComponent;
  private readonly keyFieldName = 'id';
  public isAlive: boolean = true;

  constructor(
    public gridOptions: MEPGridOptions,
    protected summaryFacade: SummaryFacade,
    protected translocoService: TranslocoService,
    protected router: Router
  ) {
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

  ngOnDestroy() {
    this.isAlive = false;
  }
}
