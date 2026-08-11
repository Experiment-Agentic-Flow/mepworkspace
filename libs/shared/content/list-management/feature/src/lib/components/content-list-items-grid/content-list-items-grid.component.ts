import {
  Component,
  EnvironmentInjector,
  EventEmitter,
  Input,
  OnInit,
  Output,
  Signal,
  TemplateRef,
  ViewChild,
  computed,
  effect,
  inject,
  runInInjectionContext,
  signal,
  ChangeDetectionStrategy,
} from '@angular/core';
import {
  ContentListFacade,
  ContentListItemFacade,
  ContextFacade,
  CustomStoreProviderService,
  ListItemResolverProvider,
} from '@hcworkspace/shared/content/list-management/data-access';
import { ContentListItem, ListItemOptions } from '@hcworkspace/shared/content/list-management/model';
import { MepDialogService, createDialogOptions } from '@hcworkspace/shared/user-interface/mep-dialog';
import {
  MepGridApi,
  MEPGridComponent,
  MEPGridOptions,
  createEditingOptions,
  createGridOptions,
  createSelectionOptions,
  amberCellNotificationOption,
  createExtensionMethods,
  RowMove,
  createLocalStorageSave,
  createLocalStorageLoad,
} from '@hcworkspace/shared/user-interface/mep-grid';
import {
  getDefaultCustomHtmlToolbarItem,
  getDeleteToolbarItem,
  getPrimaryToolbarItem,
} from '@hcworkspace/shared/user-interface/mep-toolbar';
import { TranslocoService } from '@jsverse/transloco';
import { Observable, Subject } from 'rxjs';
import { take } from 'rxjs/operators';
import { featureScopeName } from '../../transloco.scope';
import { OperationToastService } from '../../services/operation-toast.service';
import { TooltipProvider } from './tooltip-provider/tooltip-provider';
import { ApplicationSettingsApi } from '@hcworkspace/shared/application-settings/api';
import { RegionService } from '@hcworkspace/shared/utilities/region';
import { Column } from 'devextreme/ui/data_grid';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

@Component({
  selector: 'mep-content-list-items-grid',
  templateUrl: './content-list-items-grid.component.html',
  styleUrls: ['./content-list-items-grid.component.scss'],
  providers: [CustomStoreProviderService],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class ContentListItemsGridComponent implements OnInit {
  private environmentInjector = inject(EnvironmentInjector);

  private readonly selectedItemId = signal(null);
  private isReadonlyContentList = signal(false);
  private mepGridApi: MepGridApi;
  private isDeleteInProgress = false;

  hasNoLists = false;
  selectedListId = signal<string>(undefined);

  gridOptions: MEPGridOptions;
  isSanitizedContentShown: Signal<boolean> = signal(false);

  @Input() listItemOptions: ListItemOptions;
  @Output() addItemClicked: EventEmitter<boolean> = new EventEmitter();
  @Output() itemEditingChanged: EventEmitter<boolean> = new EventEmitter();
  @ViewChild(MEPGridComponent) mepGrid: MEPGridComponent;
  @ViewChild('clearSanitizedFilter', { static: true }) clearSanitizedFilter: TemplateRef<any>;

  constructor(
    private translocoService: TranslocoService,
    private dialogService: MepDialogService,
    private contentListItemFacade: ContentListItemFacade,
    private contentListFacade: ContentListFacade,
    private customStoreProviderService: CustomStoreProviderService,
    private itemResolverProvider: ListItemResolverProvider,
    private operationToastService: OperationToastService,
    private tooltipProvider: TooltipProvider,
    private applicationSettingsApi: ApplicationSettingsApi,
    private regionService: RegionService,
    private contextFacade: ContextFacade
  ) {
    this.operationToastService.toastOnOperationFailure({
      created: {
        stream$: this.contentListItemFacade.itemCreatedFailure$,
        translationKey: 'contentListsGrid.itemCreatedFailure',
      },
      deleted: {
        stream$: this.contentListItemFacade.itemDeletedFailure$,
        translationKey: 'contentListsGrid.itemDeletedFailure',
      },
      updated: {
        stream$: this.contentListItemFacade.itemUpdatedFailure$,
        translationKey: 'contentListsGrid.itemUpdatedFailure',
      },
      updatedListId: {
        stream$: this.contentListItemFacade.itemListIdUpdatedFailure$,
        translationKey: 'contentListsGrid.itemListIdUpdatedFailure',
      },
    });

    this.operationToastService.toastOnOperationSuccess({
      created: {
        stream$: this.contentListItemFacade.itemCreatedSuccess$,
        translationKey: 'contentListsGrid.itemCreatedSuccess',
      },
      deleted: {
        stream$: this.contentListItemFacade.itemDeletedSuccess$,
        translationKey: 'contentListsGrid.itemDeletedSuccess',
      },
      updated: {
        stream$: this.contentListItemFacade.itemUpdatedSuccess$,
        translationKey: 'contentListsGrid.itemUpdatedSuccess',
      },
      updatedListId: {
        stream$: this.contentListItemFacade.itemListIdUpdatedSuccess$,
        translationKey: 'contentListsGrid.itemListIdUpdatedSuccess',
      },
    });
  }

  ngOnInit(): void {
    this.listItemOptions.canComponentDeactivate = () => this.canComponentDeactivate();
    this.configureGridOptions();

    this.isReadonlyContentList = computed(() => this.contentListFacade.selectedList()?.isSeeded) as any;

    runInInjectionContext(this.environmentInjector, () => {
      effect(() => {
        this.selectedListId.set(this.contentListFacade.selectedList()?.id);
        this.mepGrid?.dxGrid?.instance.cancelEditData();
        this.reloadGrid();
      });

      this.contentListItemFacade.itemAddedSuccess$.pipe(takeUntilDestroyed()).subscribe(() => {
        this.reloadGrid();
      });

      this.contentListItemFacade.itemListIdUpdatedSuccess$.pipe(takeUntilDestroyed()).subscribe(() => {
        this.reloadGrid();
      });

      this.contentListItemFacade.itemMovedSuccess$.pipe(takeUntilDestroyed()).subscribe(() => {
        this.reloadGrid();
      });
    });

    this.isSanitizedContentShown = this.contextFacade.isSanitizedContentShown;
  }

  onGridApiReady(gridApi) {
    this.mepGridApi = gridApi;

    // The gridApi being used to drive this state is scoped to this component, meaning any related stage changes
    // that need to propagate out of this component requires us to either:
    // A. Declare an effect to monitor the signal and emit when changes occur
    // B. Expose the signal directly is some fashion (perhaps the use of a component store would be a possibility)
    runInInjectionContext(this.environmentInjector, () => {
      effect(() => {
        this.itemEditingChanged.emit(this.mepGridApi.isNewRowActive() || this.mepGridApi.isRowDirty());
      });
    });
  }

  clearFilter() {
    this.contextFacade.clearSanitizedView();
  }

  onRowMoved(e: RowMove) {
    this.contentListItemFacade.moveListItem(e.itemToMove.id, e.lowerBoundKey, e.upperBoundKey);
    this.mepGrid.dxGrid.instance.selectRows([e.itemToMove.id], false);
  }

  private configureGridOptions() {
    const gridStoreKey = this.listItemOptions.storageKey;
    this.gridOptions = createGridOptions({
      columns: this.listItemOptions.columnOptions, // HON-25724: Add check for columns or provide a default column when not configured
      editing: createEditingOptions({
        allowAdding: this.listItemOptions.isCreateItemEnabled(),
        mode: 'cell',
        allowUpdating: this.listItemOptions.isCreateItemEnabled(),
        selectTextOnEditStart: true,
      }),
      rowDragging: {
        group: 'none',
        allowDropInsideItem: false,
        allowReordering: false,
        showDragIcons: false,
        scrollSpeed: 60,
        container: '#contentListGridContainer',
        boundary: '#contentListSplitContainer',
      },
      scrolling: { mode: 'virtual', rowRenderingMode: 'virtual' },
      allowColumnReordering: true,
      stateStoring: {
        enabled: true,
        type: 'custom',
        customSave: createLocalStorageSave({ storageKey: gridStoreKey }),
        customLoad: createLocalStorageLoad({ storageKey: gridStoreKey }),
      },
    });

    this.gridOptions.selection = createSelectionOptions({
      showRowSelector: this.listItemOptions.isCreateItemEnabled(),
    });

    this.gridOptions.dataSource = this.customStoreProviderService.createCustomStore(this.selectedListId);

    this.gridOptions.errorRowEnabled = false;
    this.gridOptions.toolbarOptions.visible = true;
    this.gridOptions.toolbarOptions.showColumnPicker = true;
    this.gridOptions.scrolling.showScrollbar = 'onHover';

    this.gridOptions.currencySymbol = this.regionService.getCurrencySymbolBasedOnRegion(
      this.applicationSettingsApi.region()
    );

    this.gridOptions.onSelectionChanged = (e) => {
      this.selectedItemId.set(e.selectedRowKeys.length > 0 ? e.selectedRowKeys[0] : null);
    };

    this.gridOptions.onInitNewRow = (e) => {
      e.promise = new Promise<any>((resolve) => {
        this.itemResolverProvider
          .getCurrentResolver()
          .resolveNewItem()
          .pipe(take(1))
          .subscribe((newItem) => resolve((e.data = newItem)));
      });
    };

    this.gridOptions.onRowInserting = (e) => {
      e.cancel = this.isDeleteInProgress;
    };

    this.gridOptions.sorting = { mode: 'multiple' };
    this.gridOptions.repaintChangesOnly = true;

    this.setupNoDataInfoGraphic();
    this.setupToolbarOptions();

    this.gridOptions.onEditorPreparing = (e) => {
      if (e.parentType === 'dataRow' && e.editorName === 'dxTextBox') {
        const defaultValueChangeHandler = e.editorOptions.onValueChanged;

        e.editorOptions.onValueChanged = (args) => {
          if (typeof args.value === 'string') {
            const trimmedValue = args.value.trim();
            args.value = trimmedValue;
            defaultValueChangeHandler(args);
          }
        };
      }
    };

    // The computing of cell notifications incurs a performance hit as all cells are evaluated even if no notification is needed.
    // Notifications are only needed in the case when sanitized content is being shown, therefore toggling them on and off based on that state.
    runInInjectionContext(this.environmentInjector, () => {
      effect(() => {
        if (this.contextFacade.isSanitizedContentShown()) {
          this.gridOptions.extensionMethods = createExtensionMethods({
            showCellNotification: this.showSanitizedDataCellNotification,
          });
          this.gridOptions.paging = { enabled: true, pageSize: 100 };
          this.gridOptions.remoteOperations = { paging: true };
          this.gridOptions.scrolling = { mode: 'standard' };
        } else {
          this.gridOptions.extensionMethods = null;
          this.gridOptions.paging = { enabled: false };
          this.gridOptions.remoteOperations = false;
          this.gridOptions.scrolling = { mode: 'virtual', rowRenderingMode: 'virtual', showScrollbar: 'onHover' };
        }
      });
    });
  }

  // HON-25726: Create delete item dialog service to handle this responsibility / standardize and reuse mep-dialog
  private deleteListItem() {
    const deleteItemTitle = `${featureScopeName}.contentListsGrid.deleteItemDialogTitle`;
    const deleteItemDescription = `${featureScopeName}.contentListsGrid.deleteItemDialogDescription`;
    const deleteItemConfirmButton = `${featureScopeName}.contentListsGrid.deleteItemDialogConfirmButton`;

    const dialogOptions = createDialogOptions({
      title: this.translocoService.translate(deleteItemTitle),
      message: this.translocoService.translate(deleteItemDescription),
      primaryButtonText: this.translocoService.translate(deleteItemConfirmButton),
      secondaryButtonText: this.translocoService.translate('cancelButton'),
    });

    const result = this.dialogService.customDialog(dialogOptions);

    result.afterClosed$.subscribe((deleteConfirmed) => {
      if (deleteConfirmed) {
        this.mepGrid.dxGrid.instance.deleteRow(this.mepGrid.dxGrid.instance.getRowIndexByKey(this.selectedItemId()));
      }
    });
  }

  private deleteNewListItem() {
    if (this.mepGridApi.isRowDirty()) {
      this.isDeleteInProgress = true;
      const discardChangesConfirmationDialog = this.dialogService.discardChangesConfirmation();
      discardChangesConfirmationDialog.afterClosed$.subscribe((dialogResult) => {
        if (dialogResult) {
          this.mepGrid.dxGrid.instance.cancelEditData();
        } else {
          this.mepGridApi.focusLastEditedCell();
        }

        this.isDeleteInProgress = false;
      });
    } else {
      this.mepGrid.dxGrid.instance.cancelEditData();
    }
  }

  private reloadGrid() {
    this.mepGrid?.dxGrid?.instance.refresh();
  }

  // HON-25599: Improve encapsulation of toolbar configuration
  private setupToolbarOptions() {
    this.gridOptions.toolbarOptions.reorderItems.isVisible = this.listItemOptions.isReorderingEnabled;
    this.gridOptions.toolbarOptions.reorderItems.isDisabled = computed(
      () => this.isReadonlyContentList() || this.contextFacade.isSanitizedContentShown()
    );
    this.gridOptions.toolbarOptions.reorderItems.disabledText = computed(() =>
      this.translocoService.translate(
        `${featureScopeName}.contentListsGrid.toolbar.${this.isReadonlyContentList() ? 'reorderDisabledReadonlyListTooltip' : 'reorderDisabledTooltip'}`
      )
    );
    this.gridOptions.toolbarOptions.items = [
      getDeleteToolbarItem({
        id: 'deleteContentListItem',
        isDisabled: computed(
          () => this.isReadonlyContentList() || (!this.selectedItemId() && !this.mepGridApi.isNewRowActive())
        ),
        tooltip: computed(() =>
          this.tooltipProvider.getDeleteItemTooltip(
            this.isReadonlyContentList,
            this.selectedItemId,
            this.mepGridApi?.isNewRowActive()
          )
        ),
        itemClicked: () => this.onDeleteItemClicked(),
      }),
      getPrimaryToolbarItem({
        id: 'addContentListItem',
        text: this.translocoService.translate(`${featureScopeName}.contentListsGrid.toolbar.addItem`),
        isDisabled: computed(() => this.isReadonlyContentList() || this.contextFacade.isSanitizedContentShown()),
        isVisible: this.listItemOptions.isAddItemEnabled,
        tooltip: computed(() => this.tooltipProvider.getAddItemTooltip(this.isReadonlyContentList)),
        itemClicked: () => {
          (this.addItemClicked.emit(true), this.mepGridApi.deactivateReordering());
        },
      }),
      getPrimaryToolbarItem({
        id: 'createContentListItem',
        text: this.translocoService.translate(`${featureScopeName}.contentListsGrid.toolbar.createItem`),
        isDisabled: computed(
          () =>
            this.mepGridApi.isNewRowActive() ||
            this.isReadonlyContentList() ||
            this.contextFacade.isSanitizedContentShown()
        ),
        isVisible: this.listItemOptions.isCreateItemEnabled,
        tooltip: computed(() =>
          this.tooltipProvider.getCreateItemTooltip(this.isReadonlyContentList, this.mepGridApi?.isNewRowActive())
        ),
        itemClicked: () => this.mepGrid.dxGrid.instance.addRow(),
      }),
      getDefaultCustomHtmlToolbarItem({
        id: 'clearSanitizedFilter',
        location: 'before',
        isVisible: this.contextFacade.isSanitizedContentShown,
        htmlTemplateRef: this.clearSanitizedFilter,
      }),
    ];
  }

  private setupNoDataInfoGraphic() {
    this.gridOptions.noDataInfoGraphic = {
      imageSrc: 'assets/shared/images/no-items.svg',
      title: this.translocoService.translate(`${featureScopeName}.contentListsGrid.noItems`),
      message: this.translocoService.translate(`${featureScopeName}.contentListsGrid.noItemsDescription`, {
        buttonName: this.listItemOptions.isAddItemEnabled()
          ? this.translocoService.translate(`${featureScopeName}.contentListsGrid.toolbar.addItem`)
          : this.translocoService.translate(`${featureScopeName}.contentListsGrid.toolbar.createItem`),
      }),
      showOnlyOnInitialLoad: false,
    };
  }

  private onDeleteItemClicked() {
    if (this.mepGridApi.isNewRowActive()) {
      this.deleteNewListItem();
    } else {
      this.deleteListItem();
    }
  }

  private canComponentDeactivate(): boolean | Observable<boolean> {
    if (!this.mepGridApi || !this.mepGrid?.dxGrid) {
      return true;
    }
    this.mepGrid.dxGrid.instance.closeEditCell();

    if (!this.mepGridApi.isNewRowActive() || !this.mepGridApi.isRowDirty() || this.mepGridApi.isRowValid()) {
      return true;
    }

    const canDeactivate$: Subject<boolean> = new Subject<boolean>();
    const discardChangesConfirmationDialog = this.dialogService.discardChangesConfirmation();
    discardChangesConfirmationDialog.afterClosed$.subscribe((dialogResult) => {
      canDeactivate$.next(dialogResult);

      if (!dialogResult) {
        this.mepGridApi.focusLastEditedCell();
      }
    });

    return canDeactivate$;
  }

  private showSanitizedDataCellNotification = (cell: { data?: ContentListItem; column?: Column }) => {
    if (Object.keys(cell.data.sanitizedProps || {}).length > 0) {
      const propertyName = cell.column.dataField.replace('itemProps.', '');

      if (cell.data.sanitizedProps.hasOwnProperty(propertyName) && cell.data.sanitizedProps[propertyName]) {
        var notification = amberCellNotificationOption();
        notification.visible = true;
        notification.tooltip = this.translocoService.translate(
          `${featureScopeName}.contentListsGrid.sanitizedTooltip`,
          {
            sanitizedValue: cell.data.sanitizedProps[propertyName],
          }
        );

        return notification;
      }
    }
  };
}
