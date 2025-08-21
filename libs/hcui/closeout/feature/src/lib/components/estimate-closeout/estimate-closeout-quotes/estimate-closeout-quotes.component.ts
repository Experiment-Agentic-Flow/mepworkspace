import { Component, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { MEPGridComponent, MEPGridOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { EstimateCloseoutQuotesGridConfig } from './configuration/estimate-closeout-quotes-grid-config';
import { defaultCreateToolbarItem, defaultDeleteToolbarItem } from '@hcworkspace/shared/user-interface/mep-toolbar';
import { TranslocoService } from '@jsverse/transloco';
import { CloseoutQuote, CloseoutQuotesFacade, CustomStoreProviderService } from '@hcworkspace/hcui/closeout/data-access';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';
import CustomStore from 'devextreme/data/custom_store';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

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
    private closeoutQuotesFacade: CloseoutQuotesFacade,
  ) {
    this.gridOptions = this.gridConfig.options;
    this.gridOptions.dataSource = this.customStoreProviderService.createCustomStore(this.estimatesApi.selectedEstimateId());
    this.subscribeToQuoteUpdates();
  }

  ngOnInit() {
    this.configureGridOptions();
    this.closeoutQuotesFacade.startQuotesSignalR(this.estimatesApi.selectedEstimateId());
  }

  private configureGridOptions() {
    this.gridOptions.scrolling.showScrollbar = 'onHover';
    this.gridOptions.remoteOperations = false;
    this.gridOptions.editing.mode = 'cell';
    this.gridOptions.editing.refreshMode = 'repaint';
    this.gridOptions.repaintChangesOnly = true;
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
        description: null,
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
    this.closeoutQuotesFacade.quoteCostUpdatedSuccess$.pipe(takeUntilDestroyed()).subscribe((updatedQuoteValues) => {
      (this.gridOptions.dataSource as CustomStore).push([{ 
        type: 'update', 
        key: updatedQuoteValues.quoteId, 
        data: {
          cost: updatedQuoteValues.cost,
          netCost: updatedQuoteValues.netCost,
          total: updatedQuoteValues.quoteTotal
        } 
      }]);
    });

    this.closeoutQuotesFacade.quoteTaxUpdatedSuccess$.pipe(takeUntilDestroyed()).subscribe((updatedQuoteValues) => {
      (this.gridOptions.dataSource as CustomStore).push([{ 
        type: 'update', 
        key: updatedQuoteValues.quoteId, 
        data: {
          tax: updatedQuoteValues.tax,
          netCost: updatedQuoteValues.netCost,
          total: updatedQuoteValues.quoteTotal
        } 
      }]);
    });
  }

  ngOnDestroy(): void {
    this.closeoutQuotesFacade.disconnectQuotesSignalR(this.estimatesApi.selectedEstimateId());    
  }
}