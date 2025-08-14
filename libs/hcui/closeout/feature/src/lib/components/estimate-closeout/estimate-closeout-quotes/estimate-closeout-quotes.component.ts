import { Component, OnInit, ViewChild } from '@angular/core';
import { MEPGridComponent, MEPGridOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { EstimateCloseoutQuotesGridConfig } from './configuration/estimate-closeout-quotes-grid-config';
import { defaultCreateToolbarItem, defaultDeleteToolbarItem } from '@hcworkspace/shared/user-interface/mep-toolbar';
import { TranslocoService } from '@jsverse/transloco';
import { CloseoutQuote, CloseoutQuotesFacade, CustomStoreProviderService } from '@hcworkspace/hcui/closeout/data-access';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';
import CustomStore from 'devextreme/data/custom_store';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ContactsFacade } from '@hcworkspace/shared-platform-mep-contacts-data-access';
import { Contact } from '@hcworkspace/shared/platform/mep-contacts/model';
import { ContactSelectionService } from '@hcworkspace/shared-platform-mep-contacts-data-access';
import { Observable } from 'rxjs';

@Component({
  selector: 'mep-estimate-closeout-quotes',
  templateUrl: './estimate-closeout-quotes.component.html',
  styleUrls: ['./estimate-closeout-quotes.component.scss'],
  providers: [CustomStoreProviderService],
  standalone: false,
})
export class EstimateCloseoutQuotesComponent implements OnInit {
  @ViewChild(MEPGridComponent, { static: true }) mepGrid: MEPGridComponent;
  gridOptions: MEPGridOptions;
  
  isContactsPanelVisible$: Observable<boolean>;
  isContactsSpinnerVisible$: Observable<boolean>;
  selectedContactForPanel: Contact;

  constructor(
    private customStoreProviderService: CustomStoreProviderService,
    private estimatesApi: EstimatesApi,
    private gridConfig: EstimateCloseoutQuotesGridConfig,
    private translocoService: TranslocoService,
    private closeoutQuotesFacade: CloseoutQuotesFacade,
    private contactsFacade: ContactsFacade,
    private contactSelectionService: ContactSelectionService
  ) {
    this.gridOptions = this.gridConfig.options;
    this.gridOptions.dataSource = this.customStoreProviderService.createCustomStore(this.estimatesApi.selectedEstimateId());
    this.subscribeToQuoteUpdates();
  }

  ngOnInit() {
    this.configureGridOptions();
    this.closeoutQuotesFacade.startQuotesSignalR(this.estimatesApi.selectedEstimateId());
    this.initContactsPanel();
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

  private initContactsPanel(): void {
    this.isContactsPanelVisible$ = this.contactsFacade.isPanelOpen$;
    this.isContactsSpinnerVisible$ = this.contactsFacade.isBusy$;
    
    this.selectedContactForPanel = {
      id: '',
      firstName: '',
      lastName: '',
      email: '',
      phoneNumber: '',
      company: '',
      addressLine1: '',
      addressLine2: '',
      city: '',
      stateProvince: '',
      postalCode: '',
      country: '',
    };
  }

  private subscribeToQuoteUpdates() {
    this.closeoutQuotesFacade.quoteUpdatedSuccess$.pipe(takeUntilDestroyed()).subscribe((updatedQuoteValues) => {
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
  }

  onCloseContactsPanel(): void {
    this.contactsFacade.closePanel();
    this.contactSelectionService.closeContactsPanel();
  }
  
  onSaveContact(contact: Contact): void {
    this.contactsFacade.saveContact(contact);
    const supplierName = contact.company || `${contact.firstName} ${contact.lastName}`.trim();

    const displayObj = {
      contactId: contact.id,
      supplierName: supplierName,
      toString: () => supplierName,
      value: supplierName
    };
    this.contactSelectionService.saveContact(displayObj);
    
    this.contactsFacade.closePanel();
  }
}