import { Component, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { MEPGridComponent, MEPGridOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { EstimateCloseoutQuotesGridConfig } from './configuration/estimate-closeout-quotes-grid-config';
import { defaultCreateToolbarItem, defaultDeleteToolbarItem } from '@hcworkspace/shared/user-interface/mep-toolbar';
import { TranslocoService } from '@ngneat/transloco';
import { CloseoutFacade, CloseoutQuote, CustomStoreProviderService } from '@hcworkspace/hcui/closeout/data-access';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';
import { Store } from '@ngrx/store';
import DataSource from 'devextreme/data/data_source';
import CustomStore from 'devextreme/data/custom_store';

@Component({
  selector: 'mep-estimate-closeout-quotes',
  templateUrl: './estimate-closeout-quotes.component.html',
  styleUrls: ['./estimate-closeout-quotes.component.scss'],
  providers: [CustomStoreProviderService],
  standalone: false,
})
export class EstimateCloseoutQuotesComponent implements OnInit, OnDestroy {
  @ViewChild(MEPGridComponent, { static: true }) mepGrid: MEPGridComponent;
  gridOptions: MEPGridOptions;

  constructor(
    private customStoreProviderService: CustomStoreProviderService,
    private estimatesApi: EstimatesApi,
    private gridConfig: EstimateCloseoutQuotesGridConfig,
    private translocoService: TranslocoService,
    private closeoutFacade: CloseoutFacade,
  ) {
    this.gridOptions = this.gridConfig.options;
    this.gridOptions.dataSource = this.customStoreProviderService.createCustomStore(this.estimatesApi.selectedEstimateId());
  }

  ngOnInit() {
    this.configureGridOptions();
    this.subscribeToQuoteUpdates();
    this.closeoutFacade.startQuotesSignalR(this.estimatesApi.selectedEstimateId());
  }

  private configureGridOptions() {
    this.gridOptions.scrolling.showScrollbar = 'onHover';
    this.gridOptions.remoteOperations = false;
    this.gridOptions.editing.mode = 'cell';
    this.gridOptions.editing.refreshMode = 'repaint';
    this.gridOptions.repaintChangesOnly = true;
    this.gridOptions.remoteOperations = true;
    this.gridOptions.paging.pageSize = 100;
    this.gridOptions.height = '100%';
    this.gridOptions.width = '100%';
    this.gridOptions.toolbarOptions.visible = true;
    this.gridOptions.toolbarOptions.elementAttr = { id: 'estimateGridToolbar' };
    this.gridOptions.toolbarOptions.items = [
      {
        ...defaultDeleteToolbarItem,
        id: 'deleteQuote',
      },
      {
        ...defaultCreateToolbarItem,
        id: 'createQuote',
        text: this.translocoService.translate('closeoutFeature.quotesGrid.addQuote'),
        itemClicked: () => this.mepGrid.dxGrid.instance.addRow(),
      },
    ];

    this.gridOptions.noDataInfoGraphic = {
      imageSrc: '',
      title: this.translocoService.translate(`closeoutFeature.quotesGrid.noQuotesPlaceholderTitle`),
      message: this.translocoService.translate(`closeoutFeature.quotesGrid.noQuotesPlaceholderMessage`, {
      }),
      showOnlyOnInitialLoad: false,
    };

    this.gridOptions.onInitNewRow = (e) => {
      e.data = {
        id: null,
        estimateId: this.estimatesApi.selectedEstimateId(),
        description: undefined,
        supplier: null,
        cost: undefined,
        costAdjPercent: null,
        costAdjAmount: null,
        netCost: null,
        tax: null,
        overhead: null,
        markup: null,
        total: null
      } as CloseoutQuote;
    };
  }

  private subscribeToQuoteUpdates() {
    this.closeoutFacade.quoteUpdatedSuccess$.subscribe((updatedQuoteValues) => {
      console.log('Updating quote totals on UI:', updatedQuoteValues);
      // Handle the quote update logic here, e.g., refresh the grid or update the UI
      this.customStoreProviderService.cachedItems = this.customStoreProviderService.cachedItems.map((item) => {
        if (item.id === updatedQuoteValues.quoteId) {
          // Update the item with the new values if present from action
          return { ...item,
            cost: updatedQuoteValues.cost ?? item.cost,
            netCost: updatedQuoteValues.netCost ?? item.netCost,
            total: updatedQuoteValues.quoteTotal ?? item.total
          };
        }

        //this.customStoreProviderService.cachedItems.push([{ type: 'update', key: item.id, data: item }]);
        //(this.mepGrid.dxGrid.instance as any).repaint();
        return item;
      });

      this.mepGrid.dxGrid.instance.repaint();
    });
  }

  ngOnDestroy(): void {
    
  }
}
