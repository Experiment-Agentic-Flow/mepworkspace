import { Component, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { MEPGridComponent, MEPGridOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { EstimateCloseoutQuotesGridConfig } from './configuration/estimate-closeout-quotes-grid-config';
import { defaultCreateToolbarItem, defaultDeleteToolbarItem } from '@hcworkspace/shared/user-interface/mep-toolbar';
import { TranslocoService } from '@jsverse/transloco';
import { CloseoutQuote, CloseoutQuotesFacade, CustomStoreProviderService } from '@hcworkspace/hcui/closeout/data-access';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';
import CustomStore from 'devextreme/data/custom_store';
import { EstimateCloseoutQuotesGridColumnDefinition } from './configuration/estimate-closeout-quotes-grid-column-definition';
import { TranslocoLocaleService } from '@jsverse/transloco-locale';
import DataSource from 'devextreme/data/data_source';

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
  estimateTotal: number;

  constructor(
    private customStoreProviderService: CustomStoreProviderService,
    private columnDefinitions: EstimateCloseoutQuotesGridColumnDefinition,
    private estimatesApi: EstimatesApi,
    private gridConfig: EstimateCloseoutQuotesGridConfig,
    private translocoService: TranslocoService,
    private translocoLocaleService: TranslocoLocaleService,
    private closeoutQuotesFacade: CloseoutQuotesFacade,
  ) {
    this.gridOptions = this.gridConfig.options;
    this.gridOptions.dataSource = new DataSource({
      store: this.customStoreProviderService.createCustomStore(this.estimatesApi.selectedEstimateId()),
      reshapeOnPush: true
    });
  }

  ngOnInit() {
    this.configureGridOptions();
    this.subscribeToEstimateTotalUpdates();
    this.subscribeToQuoteUpdates();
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
    this.gridOptions.summary = this.setupSummaryTotals();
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
    this.closeoutQuotesFacade.quoteUpdatedSuccess$.subscribe((updatedQuoteValues) => {
      console.log('Updating quote totals on UI:', updatedQuoteValues);

      (this.gridOptions.dataSource as DataSource).store().push([{ 
        type: 'update', 
        key: updatedQuoteValues.quoteId, 
        data: {
          cost: updatedQuoteValues.cost,
          netCost: updatedQuoteValues.netCost,
          total: updatedQuoteValues.quoteTotal
        } 
      }]);
    });
  }

  private subscribeToEstimateTotalUpdates() {
    this.closeoutQuotesFacade.estimateQuoteTotalUpdated$.subscribe((estimateTotal) => {
      console.log('Updating estimate total on UI:', estimateTotal);
      // Handle the estimate total update logic here if needed
      this.estimateTotal = estimateTotal;
    });
  }

  private setupSummaryTotals() {
    return {
      totalsLabelText: this.translocoService.translate('newSummary.grid.totals'),
      totalItems: [
        {
          column: this.columnDefinitions.total.dataField,
          summaryType: 'sum',
          customizeText: (e) => this.translocoLocaleService.localizeNumber(e.value, 'currency', undefined, {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2,
          }),
        },
      ],
    };
  }

  ngOnDestroy(): void {
    
  }
}
