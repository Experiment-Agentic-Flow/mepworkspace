import { Component, OnDestroy, OnInit, ViewChild, ChangeDetectorRef } from '@angular/core';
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
  // isContactPanelOpen = false;

  // Store the current row being edited
  private currentEditRowKey: string;
  // Keep track of the last clicked row as a fallback
  private lastClickedRowKey: string;

  constructor(
    private customStoreProviderService: CustomStoreProviderService,
    private estimatesApi: EstimatesApi,
    private gridConfig: EstimateCloseoutQuotesGridConfig,
    private translocoService: TranslocoService,
    private closeoutQuotesFacade: CloseoutQuotesFacade,
    private contactsFacade: ContactsFacade,
    private contactSelectionService: ContactSelectionService,
    private cdr: ChangeDetectorRef
  ) {
    this.gridOptions = this.gridConfig.options;
    this.gridOptions.dataSource = this.customStoreProviderService.createCustomStore(this.estimatesApi.selectedEstimateId());
    this.subscribeToQuoteUpdates();
  }

  ngOnInit() {
    this.configureGridOptions();
    this.closeoutQuotesFacade.startQuotesSignalR(this.estimatesApi.selectedEstimateId());
    this.initContactsPanel();
    
    // Listen for panel open events from the ContactSelectCellTemplateComponent
    this.contactsFacade.isPanelOpen$.pipe(
      takeUntilDestroyed()
    ).subscribe(isOpen => {
      // this.isContactPanelOpen = isOpen;
      if (isOpen) {
        console.log('Contact panel opened externally, tracking focused cell');
        // When the panel opens, try to get the current cell being edited
        // This handles the case when opened from ContactSelectCellTemplateComponent
        if (!this.currentEditRowKey) {
          const grid = this.mepGrid?.dxGrid?.instance;
          if (grid) {
            // Try to get the selected row or focused row
            const selectedKeys = grid.getSelectedRowKeys();
            if (selectedKeys && selectedKeys.length > 0) {
              this.currentEditRowKey = selectedKeys[0];
            } else {
              const focusedRowKey = grid.option('focusedRowKey');
              if (focusedRowKey) {
                this.currentEditRowKey = focusedRowKey;
              }
            }
            console.log('Current edit row key set to:', this.currentEditRowKey);
          }
        }
      }
    });
  }
  
  private initContactsPanel(): void {
    this.isContactsPanelVisible$ = this.contactsFacade.isPanelOpen$;
    this.isContactsSpinnerVisible$ = this.contactsFacade.isBusy$;
    
    // Initialize selectedContactForPanel with default empty values to prevent undefined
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
    
    // Add event handlers to track the row being edited - using multiple events for better tracking
    this.gridOptions.onEditingStart = (e) => {
      this.currentEditRowKey = e.key;
      console.log('Editing started for row key:', e.key, 'Column:', e.column?.dataField);
    };
    
    // Track any cell click to update the current row key
    this.gridOptions.onCellClick = (e) => {
      this.currentEditRowKey = e.key;
      this.lastClickedRowKey = e.key; // Keep track of last clicked as fallback
      console.log('Cell clicked, row key:', e.key, 'Column:', e.column?.dataField);
    };
    
    // Track row clicks
    this.gridOptions.onRowClick = (e) => {
      this.currentEditRowKey = e.key;
      this.lastClickedRowKey = e.key; // Keep track of last clicked as fallback
      console.log('Row clicked, row key:', e.key);
    };
    
    // Track when a row is focused
    this.gridOptions.onFocusedRowChanged = (e) => {
      if (e.row && e.row.key) {
        this.currentEditRowKey = e.row.key;
        console.log('Focused row changed, row key:', e.row.key);
      }
    };
    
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

  onCreateNewContact(): void {
    // Ensure we have a valid row key before opening the contact panel
    const rowKey = this.getValidRowKey();
    if (rowKey) {
      this.currentEditRowKey = rowKey;
    }
    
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
    
    // Use setTimeout to move the panel opening to the next change detection cycle
    setTimeout(() => {
      this.contactsFacade.openPanel();
      this.cdr.detectChanges();
      console.log('Create new contact clicked from quotes grid', this.currentEditRowKey);
    }, 0);
  }
  
  onCloseContactsPanel(): void {
    this.contactsFacade.closePanel();
    
    // Get a valid row key for the current edit context
    const rowKey = this.getValidRowKey();
    if (rowKey) {
      const grid = this.mepGrid.dxGrid.instance;
      const rowIndex = grid.getRowIndexByKey(rowKey);
      
      if (rowIndex >= 0) {
        // Focus the supplier cell to prepare for dropdown opening
        const supplierColumnIndex = grid.getVisibleColumnIndex('supplier');
        
        if (supplierColumnIndex >= 0) {
          // Store cell info for the dropdown to use
          const cellInfo = {
            rowKey: rowKey,
            rowIndex: rowIndex,
            columnIndex: supplierColumnIndex,
            key: rowKey
          };
          
          // Notify via service that the panel is closed with current cell info
          this.contactSelectionService.setCurrentCellInfo(cellInfo);
          this.contactSelectionService.closeContactsPanel(cellInfo);
          
          // Use setTimeout to ensure the panel is fully closed first
          // setTimeout(() => {
          //   // Focus the cell
          //   const cellElement = grid.getCellElement(rowIndex, supplierColumnIndex);
          //   if (cellElement) {
          //     console.log('Focusing supplier cell:', cellElement, rowIndex, supplierColumnIndex);
          //     grid.focus(cellElement);
          //   }
          // }, 100);
        }
      }
    }
  }
  
  onSaveContact(contact: Contact): void {
    console.log('Saving contact with current edit row key:', this.currentEditRowKey);
    
    // Save the contact
    this.contactsFacade.saveContact(contact);
    
    // After saving, set this contact as the supplier for the currently edited row
    const grid = this.mepGrid.dxGrid.instance;
    
    // Use our helper method to get a valid row key
    const rowKey = this.getValidRowKey();
    
    console.log('Using row key for supplier update:', rowKey);
    
    if (rowKey) {
      // Format the supplier display object according to the Supplier interface requirements
      const supplierName = contact.company || `${contact.firstName} ${contact.lastName}`.trim();
      const displayObj = {
        contactId: contact.id,
        supplierName: supplierName
      };
      
      try {
        // Find the row index and update the cell
        const rowIndex = grid.getRowIndexByKey(rowKey);
        console.log('Row index for key', rowKey, ':', rowIndex);
        
        if (rowIndex >= 0) {
          console.log('Setting supplier for row', rowIndex, 'to:', displayObj);
          
          // Create cell info for the service
          const cellInfo = {
            rowKey: rowKey,
            rowIndex: rowIndex,
            columnIndex: grid.getVisibleColumnIndex('supplier'),
            key: rowKey
          };
          
          // Update the selection service with current cell and saved contact
          this.contactSelectionService.setCurrentCellInfo(cellInfo);
          this.contactSelectionService.saveContact(contact, cellInfo);
          
          // Also update the cell value directly for this component's use
          // grid.cellValue(rowIndex, 'supplier', displayObj);
          
          // Save the changes
          // grid.saveEditData();
          console.log('Changes saved to grid');
        } else {
          console.warn('Could not find row index for key:', rowKey);
        }
      } catch (error) {
        console.error('Error updating supplier:', error);
      }
    } else {
      console.warn('No valid row key found for updating supplier');
    }
    
    // Close the panel after saving
    this.contactsFacade.closePanel();
  }
  
  onFormContactChanged(contact: Contact): void {
    this.selectedContactForPanel = contact;
    this.cdr.detectChanges();
  }
  
  /**
   * Helper method to ensure we always have a valid row key
   * This method tries multiple approaches to find a valid row key
   */
  private getValidRowKey(): string | null {
    const grid = this.mepGrid?.dxGrid?.instance;
    if (!grid) {
      console.log('Grid instance not available');
      return null;
    }
    
    // Try all possible ways to get a row key
    
    // 1. First try the current tracked edit row key
    if (this.currentEditRowKey) {
      console.log('Using tracked currentEditRowKey:', this.currentEditRowKey);
      return this.currentEditRowKey;
    }
    
    // 2. Try the last clicked row key
    if (this.lastClickedRowKey) {
      console.log('Using last clicked row key:', this.lastClickedRowKey);
      return this.lastClickedRowKey;
    }
    
    // 3. Try selected row keys
    const selectedKeys = grid.getSelectedRowKeys();
    if (selectedKeys && selectedKeys.length > 0) {
      console.log('Using selected row key:', selectedKeys[0]);
      return selectedKeys[0];
    }
    
    // 4. Try focused row key
    const focusedRowKey = grid.option('focusedRowKey');
    if (focusedRowKey) {
      console.log('Using focused row key:', focusedRowKey);
      return focusedRowKey;
    }
    
    // 5. Try getting the first row as fallback
    const firstRowKey = grid.getKeyByRowIndex(0);
    if (firstRowKey) {
      console.log('Using first row key as fallback:', firstRowKey);
      return firstRowKey;
    }
    
    console.log('Could not find a valid row key');
    return null;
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
}