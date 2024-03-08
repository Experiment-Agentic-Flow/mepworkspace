import { Component, EventEmitter, Input, OnDestroy, OnInit, Output, ViewChild } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import {
  ContentListGridFacade,
  ContentListItemFacade,
  CustomStoreProviderService,
  ListItemResolverProvider,
} from '@hcworkspace/shared/content/list-management/data-access';
import { ContentListItem } from '@hcworkspace/shared/content/list-management/model';
import { MepDialogService, createDialogOptions } from '@hcworkspace/shared/user-interface/mep-dialog';
import {
  MEPColumnOptions,
  MEPGridComponent,
  MEPGridOptions,
  createEditingOptions,
  createSelectionOptions,
  createGridOptions,
} from '@hcworkspace/shared/user-interface/mep-grid';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
import { defaultCreateToolbarItem, defaultDeleteToolbarItem } from '@hcworkspace/shared/user-interface/mep-toolbar';
import { TranslocoService } from '@ngneat/transloco';
import { BehaviorSubject, Observable, Subject, combineLatest, of } from 'rxjs';
import { map, take, takeUntil, tap, withLatestFrom } from 'rxjs/operators';
import { featureScopeName } from '../../transloco.scope';

@Component({
  selector: 'mep-content-list-items-grid',
  templateUrl: './content-list-items-grid.component.html',
  styleUrls: ['./content-list-items-grid.component.scss'],
  providers: [ContentListGridFacade, ContentListItemFacade, CustomStoreProviderService],
})
export class ContentListItemsGridComponent implements OnDestroy, OnInit {
  private readonly unsubscribe$ = new Subject<void>();
  private isDeleteButtonDisabled$: Observable<boolean>;
  private selectedItemId$ = new BehaviorSubject<string | null>(null);
  private isReadonlyContentList$ = new BehaviorSubject<boolean>(false);
  private isNewRowActive$ = new BehaviorSubject<boolean>(false);

  hasNoLists = false;
  selectedListId: string;
  gridOptions: MEPGridOptions;

  @Output() addItemClicked: EventEmitter<boolean> = new EventEmitter();
  @Input() columnOptions: MEPColumnOptions[] = [];

  // HON-25725 - Remove dependency on external component state and drive by item state instead
  @Input() set isAddListItemOpen(value: boolean) {
    if (!value) {
      this.refreshGrid();
    }
  }
  @Input() isAddItemToListEnabled: boolean;
  @Input() isCreateItemEnabled: boolean;

  @ViewChild(MEPGridComponent) mepGrid: MEPGridComponent;

  constructor(
    private translocoService: TranslocoService,
    private toastService: MepToastService,
    private dialogService: MepDialogService,
    private contentListItemFacade: ContentListItemFacade,
    private contentListGridFacade: ContentListGridFacade,
    private customStoreProviderService: CustomStoreProviderService,
    private itemResolverProvider: ListItemResolverProvider
  ) {
    this.isDeleteButtonDisabled$ = combineLatest([this.isReadonlyContentList$, this.selectedItemId$]).pipe(
      takeUntilDestroyed(),
      map(([isListReadonly, selectedItemId]) => isListReadonly || !selectedItemId)
    );
    this.toastOnOperationFailure({
      created: { stream$: this.contentListItemFacade.itemCreatedFailure$, translationKey: 'itemCreatedFailure' },
      deleted: { stream$: this.contentListGridFacade.itemDeletedFailure$, translationKey: 'itemDeletedFailure' },
    });

    this.toastOnOperationSuccess({
      created: { stream$: this.contentListItemFacade.itemCreatedSuccess$, translationKey: 'itemCreatedSuccess' },
      deleted: {
        stream$: this.contentListGridFacade.itemDeletedSuccess$,
        translationKey: 'itemDeletedSuccess',
        refresh: true,
      },
    });
  }

  ngOnInit(): void {
    this.configureGridOptions();

    this.contentListGridFacade.selectedList$.pipe(takeUntil(this.unsubscribe$)).subscribe((list) => {
      this.mepGrid?.dxGrid.instance.cancelEditData();
      this.selectedListId = list?.id;
      this.isReadonlyContentList$.next(list?.isSeeded);
      this.refreshGrid();
    });
  }

  private configureGridOptions() {
    this.gridOptions = createGridOptions({
      columns: this.columnOptions, // HON-25724: Add check for columns or provide a default column when not configured
      editing: createEditingOptions({
        allowAdding: this.isCreateItemEnabled,
        mode: 'cell',
        allowUpdating: this.isCreateItemEnabled,
        selectTextOnEditStart: true,
      }),
    });
    this.gridOptions.selection = createSelectionOptions({
      showRowSelector: this.isCreateItemEnabled,
    });
    this.gridOptions.dataSource = this.customStoreProviderService.createCustomStore(() => this.selectedListId);
    this.gridOptions.errorRowEnabled = false;
    this.gridOptions.toolbarOptions.visible = true;
    this.gridOptions.scrolling.showScrollbar = 'onHover';
    this.gridOptions.onSelectionChanged = (e) => {
      this.selectedItemId$.next(e.selectedRowKeys.length > 0 ? e.selectedRowKeys[0].id : null);
    };
    this.gridOptions.onEditCanceled = (e) => {
      if (this.isInsertOperation(e.changes)) {
        this.isNewRowActive$.next(false);
      }
    };
    this.gridOptions.onSaved = (e) => {
      if (this.isInsertOperation(e.changes)) {
        this.isNewRowActive$.next(false);
      }
    };
    this.gridOptions.onInitNewRow = (e) => {
      this.isNewRowActive$.next(true);
      e.promise = new Promise<any>((resolve) => {
        this.itemResolverProvider
          .getCurrentResolver()
          .resolveNewItem()
          .pipe(take(1))
          .subscribe((newItem) => resolve((e.data = newItem)));
      });
    };
    this.gridOptions.sorting = { mode: 'multiple' };
    this.gridOptions.repaintChangesOnly = true;

    this.setupToolbarOptions();
    this.setupNoDataInfoGraphic();
  }

  // HON-25726: Create delete item dialog service to handle this responsbility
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

    result.afterClosed$.pipe(withLatestFrom(this.selectedItemId$)).subscribe(([deleteConfirmed, selectedItemId]) => {
      if (deleteConfirmed) {
        this.contentListGridFacade.itemDeleted(this.selectedListId, selectedItemId);
      }
    });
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
      {
        ...defaultDeleteToolbarItem,
        id: 'deleteContentListItem',
        disableItem$: this.isDeleteButtonDisabled$,
        tooltipText$: this.isDeleteButtonDisabled$.pipe(
          map((isDisabled) => {
            if (isDisabled) {
              if (this.isReadonlyContentList$.value == true) {
                return this.translocoService.translate(
                  `${featureScopeName}.contentListsGrid.toolbar.itemReadonlyTooltip`
                );
              }
              return this.translocoService.translate(
                `${featureScopeName}.contentListsGrid.toolbar.deleteItemTooltipDisabled`
              );
            }
            return this.translocoService.translate(`${featureScopeName}.contentListsGrid.toolbar.deleteItemTooltip`);
          })
        ),
        itemClicked: (e) => {
          this.deleteListItem();
        },
      },
      {
        ...defaultCreateToolbarItem,
        text: this.translocoService.translate(`${featureScopeName}.contentListsGrid.toolbar.addItem`),
        disableItem$: this.isReadonlyContentList$,
        hideItem$: of(!this.isAddItemToListEnabled),
        tooltipText$: this.isReadonlyContentList$.pipe(
          map((isReadonly) => {
            if (isReadonly) {
              return this.translocoService.translate(
                `${featureScopeName}.contentListsGrid.toolbar.itemReadonlyTooltip`
              );
            }
            return this.translocoService.translate(`${featureScopeName}.contentListsGrid.toolbar.addItem`);
          })
        ),
        id: 'addContentListItem',
        itemClicked: (e) => {
          this.addItemClicked.emit(true);
        },
      },
      {
        ...defaultCreateToolbarItem,
        text: this.translocoService.translate(`${featureScopeName}.contentListsGrid.toolbar.createItem`),
        disableItem$: combineLatest([this.isReadonlyContentList$, this.isNewRowActive$]).pipe(
          map(([isReadOnly, isNewRowActive]) => isReadOnly || isNewRowActive)
        ),
        hideItem$: of(!this.isCreateItemEnabled),
        tooltipText$: combineLatest([this.isReadonlyContentList$, this.isNewRowActive$]).pipe(
          map(([isReadonly, isNewRowActive]) => {
            const tooltipKey = isReadonly
              ? 'itemReadonlyTooltip'
              : isNewRowActive
              ? 'creatingItemTooltip'
              : 'createItem';
            return this.translocoService.translate(`${featureScopeName}.contentListsGrid.toolbar.${tooltipKey}`);
          })
        ),
        id: 'createContentListItem',
        itemClicked: () => {
          this.mepGrid.dxGrid.instance.addRow();
        },
      },
    ];
  }

  private setupNoDataInfoGraphic() {
    this.gridOptions.noDataInfoGraphic = {
      imageSrc: 'assets/estimation/images/sad-faces.svg',
      title: this.translocoService.translate(`${featureScopeName}.contentListsGrid.noItems`),
      message: this.translocoService.translate(`${featureScopeName}.contentListsGrid.noItemsDescription`),
      showOnlyOnInitialLoad: false,
    };
  }

  private isInsertOperation(changes: any[]) {
    return changes.some((change) => change.type === 'insert');
  }

  ngOnDestroy(): void {
    this.unsubscribe$.next();
  }
}
