import {
  Component,
  computed,
  effect,
  OnDestroy,
  OnInit,
  Signal,
  signal,
  ViewChild,
  ChangeDetectionStrategy,
} from '@angular/core';
import { MepGridApi, MEPGridComponent, MEPGridOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { EstimateCloseoutQuotesGridConfig } from './configuration/estimate-closeout-quotes-grid-config';
import {
  defaultCreateToolbarItem,
  defaultCustomButtonToolbarItem,
  getDeleteToolbarItem,
} from '@hcworkspace/shared/user-interface/mep-toolbar';
import { TranslocoService } from '@jsverse/transloco';
import {
  CloseoutQuote,
  CloseoutQuotesFacade,
  CustomStoreProviderService,
} from '@hcworkspace/hcui/closeout/data-access';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';
import { EstimateCloseoutQuotesGridColumnDefinition } from './configuration/estimate-closeout-quotes-grid-column-definition';
import { TranslocoLocaleService } from '@jsverse/transloco-locale';
import DataSource from 'devextreme/data/data_source';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Contact } from '@hcworkspace/shared/platform/mep-contacts/model';
import { Observable } from 'rxjs';
import { ContactsApi } from '@hcworkspace/shared-platform-mep-contacts-api';
import { ContactsPanelComponent } from 'libs/shared/platform/mep-contacts/feature/src/lib/contacts-panel/contacts-panel.component';
import { createSelectionOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { OperationToastService } from '@hcworkspace/hcui/closeout/feature';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';
import { FeatureFlags } from '../../../closeout-flags';
import { Router } from '@angular/router';

@Component({
  selector: 'mep-estimate-closeout-quotes',
  templateUrl: './estimate-closeout-quotes.component.html',
  styleUrls: ['./estimate-closeout-quotes.component.scss'],
  providers: [CustomStoreProviderService],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class EstimateCloseoutQuotesComponent implements OnInit, OnDestroy {
  @ViewChild(MEPGridComponent, { static: true }) mepGrid: MEPGridComponent;
  @ViewChild('quotesContactsPanel') contactsPanel: ContactsPanelComponent;
  gridOptions: MEPGridOptions;

  private readonly selectedQuoteId = signal(null);
  private mepGridApi: MepGridApi;

  isContactsPanelVisible$: Observable<boolean>;
  isContactsSpinnerVisible$: Observable<boolean>;
  selectedContactForPanel: Contact;
  gridDisabled: boolean = false;
  focusedCell: { rowKey: string; dataField: string };

  costAllocationEnabled: Signal<boolean> = this.featureFlagsApi.getFlagStatus(FeatureFlags.TruEst_CostAllocation);

  constructor(
    private customStoreProviderService: CustomStoreProviderService,
    private columnDefinitions: EstimateCloseoutQuotesGridColumnDefinition,
    private estimatesApi: EstimatesApi,
    private gridConfig: EstimateCloseoutQuotesGridConfig,
    private translocoService: TranslocoService,
    private translocoLocaleService: TranslocoLocaleService,
    private closeoutQuotesFacade: CloseoutQuotesFacade,
    private contactsApi: ContactsApi,
    private operationToastService: OperationToastService,
    private featureFlagsApi: FeatureFlagsApi,
    private router: Router
  ) {
    this.gridOptions = this.gridConfig.options;
    this.gridOptions.dataSource = new DataSource({
      store: this.customStoreProviderService.createCustomStore(this.estimatesApi.selectedEstimateId()),
      reshapeOnPush: true,
    });
    this.subscribeToQuoteUpdates();

    effect(() => {
      this.gridDisabled = this.contactsApi.isPanelOpen();
    });

    this.closeoutQuotesFacade.quoteCreatedSuccess$.pipe(takeUntilDestroyed()).subscribe((quote) => {
      //get the count of items on the grid
      const count = (this.gridOptions?.dataSource as DataSource)?.items().length ?? 0;
      //Only refresh the grid if the its the first quote being added. This is to hide the noDataInfoGraphic
      if (count === 0) {
        (this.gridOptions?.dataSource as DataSource)?.reload();
      } else {
        // Otherwise just push the new quote to the grid with any updates (calcs) from the server
        (this.gridOptions.dataSource as DataSource).store().push([
          {
            type: 'update',
            key: quote.id,
            data: quote,
          },
        ]);
      }
    });

    this.operationToastService.toastOnOperationFailure({
      created: {
        stream$: this.closeoutQuotesFacade.quoteCreatedFailure$,
        translationKey: 'quotesGrid.quoteSaveFailureToast',
      },
      deleted: {
        stream$: this.closeoutQuotesFacade.quoteDeletedFailure$,
        translationKey: 'quotesGrid.quoteSaveFailureToast',
      },
      updated: {
        stream$: this.closeoutQuotesFacade.quoteUpdatedFailure$,
        translationKey: 'quotesGrid.quoteSaveFailureToast',
      },
    });
  }

  ngOnInit() {
    this.configureGridOptions();
    this.closeoutQuotesFacade.startQuotesSignalR(this.estimatesApi.selectedEstimateId());
    this.initContactsPanel();
  }

  onGridApiReady(gridApi) {
    this.mepGridApi = gridApi;
  }

  private configureGridOptions() {
    this.gridOptions.sorting = { mode: 'single' };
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
    this.gridOptions.onEditorPreparing = (event) => this.onEditorPreparing(event);
    this.gridOptions.onContentReady = (e) => this.onContentReady(e);
    this.gridOptions.toolbarOptions.items = [
      getDeleteToolbarItem({
        id: 'deleteQuote',
        isDisabled: computed(() => {
          return !this.selectedQuoteId() && !this.mepGridApi.isNewRowActive();
        }),
        tooltip: computed(() => {
          if (!this.selectedQuoteId() && !this.mepGridApi.isNewRowActive()) {
            return this.translocoService.translate('closeoutFeature.quotesGrid.deleteQuoteDisabled');
          } else {
            return this.translocoService.translate('closeoutFeature.quotesGrid.deleteQuote');
          }
        }),
        itemClicked: () => this.onDeleteQuoteClicked(),
      }),
      {
        ...defaultCustomButtonToolbarItem,
        visible: this.costAllocationEnabled(),
        id: 'allocateCost',
        text: this.translocoService.translate('closeoutFeature.allocateCost'),
        tooltipText: this.translocoService.translate('closeoutFeature.allocateQuotesTooltip'),
        templateCssClass: 'theme-button-primary-outline',
        itemClicked: () => {
          this.onAllocateCostClicked();
        },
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
      message: this.translocoService.translate(`closeoutFeature.quotesGrid.noQuotesPlaceholderMessage`, {}),
      showOnlyOnInitialLoad: false,
    };

    this.gridOptions.onSelectionChanged = (e) => {
      this.selectedQuoteId.set(e.selectedRowKeys.length > 0 ? e.selectedRowKeys[0] : null);
    };

    this.gridOptions.onInitNewRow = (e) => {
      e.data = {
        id: null,
        estimateId: this.estimatesApi.selectedEstimateId(),
        description: null,
        supplier: null,
        cost: null,
        costAdjPercent: null,
        costAdjAmount: null,
        netCost: null,
        tax: null,
        overhead: null,
        markup: null,
        total: null,
      } as CloseoutQuote;
    };

    this.gridOptions.selection = createSelectionOptions({
      showRowSelector: true,
    });
  }

  private onDeleteQuoteClicked() {
    if (this.mepGridApi.isNewRowActive()) {
      this.mepGrid.dxGrid.instance.cancelEditData();
    } else {
      this.mepGrid.dxGrid.instance.deleteRow(this.mepGrid.dxGrid.instance.getRowIndexByKey(this.selectedQuoteId()));
    }
  }

  private onAllocateCostClicked() {
    const selectedQuoteIds = this.mepGrid.dxGrid.instance.getSelectedRowKeys();
    this.router.navigate(['/estimate-closeout/cost-allocation'], {
      state: {
        filterByCostCategory: 'Quotes',
        ...(selectedQuoteIds.length > 0 && { selectedCostItemIds: selectedQuoteIds }),
      },
    });
  }

  private initContactsPanel(): void {
    this.isContactsPanelVisible$ = this.contactsApi.isPanelOpen$;
    this.isContactsSpinnerVisible$ = this.contactsApi.isBusy$;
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
    this.closeoutQuotesFacade.quoteCostUpdatedSuccess$.pipe(takeUntilDestroyed()).subscribe((updatedQuoteValues) => {
      (this.gridOptions.dataSource as DataSource).store().push([
        {
          type: 'update',
          key: updatedQuoteValues.quoteId,
          data: {
            cost: updatedQuoteValues.cost,
            netCost: updatedQuoteValues.netCost,
            total: updatedQuoteValues.quoteTotal,
          },
        },
      ]);
    });

    this.closeoutQuotesFacade.quoteCostAdjustmentUpdatedSuccess$
      .pipe(takeUntilDestroyed())
      .subscribe((updatedQuoteValues) => {
        (this.gridOptions.dataSource as DataSource).store().push([
          {
            type: 'update',
            key: updatedQuoteValues.quoteId,
            data: {
              costAdjPercent: updatedQuoteValues.costAdjPercent,
              costAdjAmount: updatedQuoteValues.costAdjAmount,
              netCost: updatedQuoteValues.netCost,
              total: updatedQuoteValues.quoteTotal,
            },
          },
        ]);
      });

    this.closeoutQuotesFacade.quoteTaxUpdatedSuccess$.pipe(takeUntilDestroyed()).subscribe((updatedQuoteValues) => {
      (this.gridOptions.dataSource as DataSource).store().push([
        {
          type: 'update',
          key: updatedQuoteValues.quoteId,
          data: {
            tax: updatedQuoteValues.tax,
            netCost: updatedQuoteValues.netCost,
            total: updatedQuoteValues.quoteTotal,
          },
        },
      ]);
    });

    this.closeoutQuotesFacade.quoteMarkupUpdatedSuccess$.pipe(takeUntilDestroyed()).subscribe((updatedQuoteValues) => {
      (this.gridOptions.dataSource as DataSource).store().push([
        {
          type: 'update',
          key: updatedQuoteValues.quoteId,
          data: {
            markup: updatedQuoteValues.markup,
            netCost: updatedQuoteValues.netCost,
            total: updatedQuoteValues.quoteTotal,
          },
        },
      ]);
    });

    this.closeoutQuotesFacade.quoteDeletedSuccess$.pipe(takeUntilDestroyed()).subscribe((updatedQuoteValues) => {
      const dataSource = this.gridOptions.dataSource as DataSource;
      const countBeforeRemoval = dataSource.items().length;
      dataSource.store().push([
        {
          type: 'remove',
          key: updatedQuoteValues.quoteId,
        },
      ]);
      // If this was the last item, reload to show the placeholder
      if (countBeforeRemoval <= 1) {
        dataSource.reload();
      }
    });

    this.closeoutQuotesFacade.quoteOverheadUpdatedSuccess$
      .pipe(takeUntilDestroyed())
      .subscribe((updatedQuoteValues) => {
        (this.gridOptions.dataSource as DataSource).store().push([
          {
            type: 'update',
            key: updatedQuoteValues.quoteId,
            data: {
              overhead: updatedQuoteValues.overhead,
              netCost: updatedQuoteValues.netCost,
              total: updatedQuoteValues.quoteTotal,
            },
          },
        ]);
      });

    // On delete or update failure, clear selection and reload the grid
    const clearSelectionAndReload = () => {
      if (this.mepGrid && this.mepGrid.dxGrid && this.mepGrid.dxGrid.instance) {
        this.mepGrid.dxGrid.instance.clearSelection();
        (this.gridOptions.dataSource as DataSource).reload();
      }
      this.selectedQuoteId.set(null);
    };

    this.closeoutQuotesFacade.quoteDeletedFailure$.pipe(takeUntilDestroyed()).subscribe(clearSelectionAndReload);
    this.closeoutQuotesFacade.quoteUpdatedFailure$.pipe(takeUntilDestroyed()).subscribe(clearSelectionAndReload);
  }

  private setupSummaryTotals() {
    return {
      totalsLabelText: this.translocoService.translate('closeoutFeature.quotesGrid.quoteGridTotal'),
      totalItems: [
        {
          column: this.columnDefinitions.total.dataField,
          summaryType: 'sum',
          customizeText: (e) =>
            this.translocoLocaleService.localizeNumber(e.value, 'currency', undefined, {
              minimumFractionDigits: 2,
              maximumFractionDigits: 2,
            }),
        },
      ],
    };
  }

  onCloseContactsPanel(): void {
    this.contactsApi.closePanel();
  }

  onSaveContact(contact: Contact): void {
    this.contactsApi.saveContact(contact);

    // Reset the contacts panel
    setTimeout(() => {
      if (this.contactsPanel) {
        this.contactsPanel.reset();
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
    }, 100);
  }

  // immediately validate and save the row when a cell edit is completed
  onEditorPreparing(event) {
    if (event.parentType === 'dataRow' && event.row.isNewRow) {
      this.focusedCell = { rowKey: event.row.data?.id, dataField: event.dataField };

      const originalKeyDown = event.editorOptions.onKeyDown;
      const firstField = this.columnDefinitions.description.dataField;
      const lastField = this.columnDefinitions.markup.dataField;

      event.editorOptions.onKeyDown = (e) => {
        const visibleRows = this.mepGrid.dxGrid.instance.getVisibleRows();
        const newRowIndex = visibleRows.findIndex((row) => row.isNewRow);

        if (e.event.key === 'Enter') {
          //If negative value, block the grid from closing/saving
          // Merge stale row data with the live in-editor value for the current field
          const inputEl = e.event.target as HTMLInputElement;
          const currentValue = inputEl ? parseFloat(inputEl.value) : e.component.option('value');
          const rowData =
            newRowIndex >= 0
              ? { ...visibleRows[newRowIndex].data, [event.dataField]: currentValue }
              : { [event.dataField]: currentValue };
          if (this.newRowHasNegativeValue(rowData)) {
            e.event.stopPropagation();
            e.event.preventDefault();
            return;
          }
        }

        if (originalKeyDown) originalKeyDown(e);

        // Handle first and last cell looping if it's a new row
        if (e.event.key === 'Tab' && !e.event.shiftKey && event.dataField === lastField) {
          e.event.preventDefault();
          this.mepGrid.dxGrid.instance.editCell(newRowIndex, firstField);
        }

        if (e.event.key === 'Tab' && e.event.shiftKey && event.dataField === firstField) {
          e.event.preventDefault();
          this.mepGrid.dxGrid.instance.editCell(newRowIndex, lastField);
        }
      };

      const originalValueChange = event.editorOptions.onValueChanged;

      event.editorOptions.onValueChanged = (args: any) => {
        // Call the original value change handler to update the grid's value
        if (originalValueChange) originalValueChange.call(this, args);

        // Before saving, check if there are any new negative values.
        // Merge stale row data with the live in-editor value for the current field
        const newRow = this.mepGrid.dxGrid.instance.getVisibleRows().find((row) => row.isNewRow);
        const mergedData = newRow
          ? { ...newRow.data, [event.dataField]: args.value }
          : { [event.dataField]: args.value };
        if (this.newRowHasNegativeValue(mergedData)) {
          return;
        }

        // Manually save the row to trigger onRowUpdating, focus on correct edit field after redraw
        this.mepGrid.dxGrid.instance.saveEditData().then(() => {
          this.mepGrid.dxGrid.instance.repaint();
        });
      };
    }
  }

  onContentReady(e: any): void {
    // after content is ready, restore focus to the previously focused cell
    if (this.focusedCell) {
      // Re-open the editor after the content is ready if necessary
      this.resetFocusedEditCell();
    }
  }

  private newRowHasNegativeValue(data: Partial<CloseoutQuote>): boolean {
    const validatedFields = [
      this.columnDefinitions.cost.dataField,
      this.columnDefinitions.costAdjPercent.dataField,
      this.columnDefinitions.costAdjAmount.dataField,
      this.columnDefinitions.tax.dataField,
      this.columnDefinitions.overhead.dataField,
      this.columnDefinitions.markup.dataField,
    ];
    return validatedFields.some((field) => {
      const value = data[field as keyof CloseoutQuote];
      return typeof value === 'number' && value < 0;
    });
  }

  private resetFocusedEditCell() {
    if (!this.focusedCell) return;

    const focusedRow = (this.gridOptions.dataSource as DataSource)
      .items()
      .find((item) => item.id === this.focusedCell.rowKey);
    if (!focusedRow) return;

    const focusedRowIndex = this.mepGrid.dxGrid.instance.getRowIndexByKey(focusedRow.id);
    if (focusedRowIndex < 0) return;

    const field = this.focusedCell.dataField;
    this.focusedCell = null;
    this.mepGrid.dxGrid.instance.editCell(focusedRowIndex, field); // Refocus on cell being edited
  }

  ngOnDestroy(): void {
    this.focusedCell = null;
    this.closeoutQuotesFacade.disconnectQuotesSignalR(this.estimatesApi.selectedEstimateId());
  }
}
