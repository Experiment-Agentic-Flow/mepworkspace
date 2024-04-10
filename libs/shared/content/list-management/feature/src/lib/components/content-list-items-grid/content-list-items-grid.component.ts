import {
  Component,
  EnvironmentInjector,
  EventEmitter,
  Input,
  OnDestroy,
  OnInit,
  Output,
  ViewChild,
  computed,
  effect,
  inject,
  runInInjectionContext,
  signal
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import {
  ContentListFacade,
  ContentListItemFacade,
  CustomStoreProviderService,
  ListItemResolverProvider,
} from '@hcworkspace/shared/content/list-management/data-access';
import { ListItemOptions } from '@hcworkspace/shared/content/list-management/model';
import { MepDialogService, createDialogOptions } from '@hcworkspace/shared/user-interface/mep-dialog';
import {
  MepGridApi,
  MEPGridComponent,
  MEPGridOptions,
  createEditingOptions,
  createGridOptions,
  createSelectionOptions,
} from '@hcworkspace/shared/user-interface/mep-grid';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
import { getDeleteToolbarItem, getPrimaryToolbarItem } from '@hcworkspace/shared/user-interface/mep-toolbar';
import { TranslocoService } from '@ngneat/transloco';
import { Observable, Subject } from 'rxjs';
import { take, takeUntil } from 'rxjs/operators';
import { featureScopeName } from '../../transloco.scope';

@Component({
  selector: 'mep-content-list-items-grid',
  templateUrl: './content-list-items-grid.component.html',
  styleUrls: ['./content-list-items-grid.component.scss'],
  providers: [CustomStoreProviderService],
})
export class ContentListItemsGridComponent implements OnDestroy, OnInit {
  private environmentInjector = inject(EnvironmentInjector);

  private readonly unsubscribe$ = new Subject<void>();
  private readonly selectedItemId = signal(null);
  private readonly isReadonlyContentList = signal(false);
  private mepGridApi: MepGridApi;
  private isDeleteInProgress = false;

  hasNoLists = false;
  selectedListId: string;
  gridOptions: MEPGridOptions;

  @Input() set isAddListItemOpen(value: boolean) {
    if (!value) {
      this.refreshGrid(); // HON-25725 - Remove dependency on external component state and drive by item state instead
    }
  }
  @Input() listItemOptions: ListItemOptions;
  @Output() addItemClicked: EventEmitter<boolean> = new EventEmitter();
  @Output() itemEditingChanged: EventEmitter<boolean> = new EventEmitter();
  @ViewChild(MEPGridComponent) mepGrid: MEPGridComponent;

  constructor(
    private translocoService: TranslocoService,
    private toastService: MepToastService,
    private dialogService: MepDialogService,
    private contentListItemFacade: ContentListItemFacade,
    private contentListFacade: ContentListFacade,
    private customStoreProviderService: CustomStoreProviderService,
    private itemResolverProvider: ListItemResolverProvider
  ) {
    // HON-25758 - Create generic OperationToastService
    this.toastOnOperationFailure({
      created: { stream$: this.contentListItemFacade.itemCreatedFailure$, translationKey: 'itemCreatedFailure' },
      deleted: { stream$: this.contentListItemFacade.itemDeletedFailure$, translationKey: 'itemDeletedFailure' },
      updated: { stream$: this.contentListItemFacade.itemUpdatedFailure$, translationKey: 'itemUpdatedFailure' },
    });

    this.toastOnOperationSuccess({
      created: { stream$: this.contentListItemFacade.itemCreatedSuccess$, translationKey: 'itemCreatedSuccess' },
      deleted: {
        stream$: this.contentListItemFacade.itemDeletedSuccess$,
        translationKey: 'itemDeletedSuccess',
        refresh: true,
      },
      updated: { stream$: this.contentListItemFacade.itemUpdatedSuccess$, translationKey: 'itemUpdatedSuccess' },
    });
  }

  ngOnInit(): void {
    this.listItemOptions.canComponentDeactivate = () => this.canComponentDeactivate();
    this.configureGridOptions();

    this.contentListFacade.selectedList$.pipe(takeUntil(this.unsubscribe$)).subscribe((list) => {
      this.mepGrid?.dxGrid.instance.cancelEditData();
      this.selectedListId = list?.id;
      this.isReadonlyContentList.set(list?.isSeeded);
      this.refreshGrid();
    });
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

  private configureGridOptions() {
    this.gridOptions = createGridOptions({
      columns: this.listItemOptions.columnOptions, // HON-25724: Add check for columns or provide a default column when not configured
      editing: createEditingOptions({
        allowAdding: this.listItemOptions.isCreateItemEnabled(),
        mode: 'cell',
        allowUpdating: this.listItemOptions.isCreateItemEnabled(),
        selectTextOnEditStart: true,
      }),
    });
    this.gridOptions.selection = createSelectionOptions({
      showRowSelector: this.listItemOptions.isCreateItemEnabled(),
    });
    this.gridOptions.dataSource = this.customStoreProviderService.createCustomStore(() => this.selectedListId);
    this.gridOptions.errorRowEnabled = false;
    this.gridOptions.toolbarOptions.visible = true;
    this.gridOptions.scrolling.showScrollbar = 'onHover';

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
        this.contentListItemFacade.itemDeleted(this.selectedListId, this.selectedItemId());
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

  private refreshGrid() {
    this.mepGrid?.dxGrid?.instance.refresh();
  }

  private toastOnOperationFailure(operations: {
    [operationKey: string]: { stream$: Observable<any>; translationKey: string };
  }) {
    for (const operation of Object.values(operations)) {
      operation.stream$.pipe(takeUntilDestroyed()).subscribe(() => {
        this.toastService.error(
          this.translocoService.translate(`${featureScopeName}.contentListsGrid.${operation.translationKey}`)
        );
      });
    }
  }

  private toastOnOperationSuccess(operations: {
    [operationKey: string]: { stream$: Observable<any>; translationKey: string; refresh?: boolean };
  }) {
    for (const operation of Object.values(operations)) {
      operation.stream$.pipe(takeUntilDestroyed()).subscribe(() => {
        if (operation.refresh) {
          this.refreshGrid();
        }
        this.toastService.success(
          this.translocoService.translate(`${featureScopeName}.contentListsGrid.${operation.translationKey}`)
        );
      });
    }
  }

  // HON-25599: Improve encapsulation of toolbar configuration
  private setupToolbarOptions() {
    this.gridOptions.toolbarOptions.items = [
      getDeleteToolbarItem({
        id: 'deleteContentListItem',
        isDisabled: computed(
          () => this.isReadonlyContentList() || (!this.selectedItemId() && !this.mepGridApi.isNewRowActive())
        ),
        tooltip: computed(() => this.getDeleteTooltip()),
        itemClicked: () => this.onDeleteItemClicked(),
      }),
      getPrimaryToolbarItem({
        id: 'addContentListItem',
        text: this.translocoService.translate(`${featureScopeName}.contentListsGrid.toolbar.addItem`),
        isDisabled: this.isReadonlyContentList.asReadonly(),
        isVisible: this.listItemOptions.isAddItemEnabled,
        tooltip: computed(() => this.getAddTooltip()),
        itemClicked: () => this.addItemClicked.emit(true),
      }),
      getPrimaryToolbarItem({
        id: 'createContentListItem',
        text: this.translocoService.translate(`${featureScopeName}.contentListsGrid.toolbar.createItem`),
        isDisabled: computed(() => this.mepGridApi.isNewRowActive() || this.isReadonlyContentList()),
        isVisible: this.listItemOptions.isCreateItemEnabled,
        tooltip: computed(() => this.getCreateTooltip()),
        itemClicked: () => this.mepGrid.dxGrid.instance.addRow(),
      }),
    ];
  }

  private setupNoDataInfoGraphic() {
    this.gridOptions.noDataInfoGraphic = {
      imageSrc: 'assets/estimation/images/no-items.svg', //HON-26122 - Move asset to a wider scope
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

  // HON-25922 - Extract into tooltipProvider
  private getCreateTooltip() {
    const key = this.isReadonlyContentList()
      ? 'itemReadonlyTooltip'
      : this.mepGridApi.isNewRowActive()
      ? 'createItemDisabledTooltip'
      : 'createItem';

    return this.translocoService.translate(`${featureScopeName}.contentListsGrid.toolbar.${key}`);
  }

  private getDeleteTooltip() {
    const key = this.isReadonlyContentList()
      ? 'itemReadonlyTooltip'
      : !this.selectedItemId() && !this.mepGridApi.isNewRowActive()
      ? 'deleteItemTooltipDisabled'
      : 'deleteItemTooltip';

    return this.translocoService.translate(`${featureScopeName}.contentListsGrid.toolbar.${key}`);
  }

  private getAddTooltip() {
    const key = this.isReadonlyContentList() ? 'itemReadonlyTooltip' : 'addItem';
    return this.translocoService.translate(`${featureScopeName}.contentListsGrid.toolbar.${key}`);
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

  ngOnDestroy(): void {
    this.unsubscribe$.next();
  }
}
