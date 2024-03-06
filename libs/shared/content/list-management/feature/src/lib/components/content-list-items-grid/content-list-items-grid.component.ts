import { Component, EventEmitter, Input, OnDestroy, OnInit, Output, ViewChild } from '@angular/core';
import {
  ContentListGridFacade,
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
  createGridOptions,
  createSelectionOptions,
} from '@hcworkspace/shared/user-interface/mep-grid';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
import { defaultCreateToolbarItem, defaultDeleteToolbarItem } from '@hcworkspace/shared/user-interface/mep-toolbar';
import { TranslocoService } from '@ngneat/transloco';
import { BehaviorSubject, Subject, combineLatest, of } from 'rxjs';
import { map, take, takeUntil } from 'rxjs/operators';
import { featureScopeName } from '../../transloco.scope';

@Component({
  selector: 'mep-content-list-items-grid',
  templateUrl: './content-list-items-grid.component.html',
  styleUrls: ['./content-list-items-grid.component.scss'],
  providers: [ContentListGridFacade, CustomStoreProviderService],
})
export class ContentListItemsGridComponent implements OnDestroy, OnInit {
  private readonly unsubscribe$ = new Subject<void>();
  private isDeleteButtonDisabled$ = new BehaviorSubject<boolean>(true);
  private isReadonlyContentList$ = new BehaviorSubject<boolean>(false);
  private isNewRowActive$ = new BehaviorSubject<boolean>(false);
  private selectedItemId: string;

  hasNoLists = false;
  selectedListId: string;
  gridOptions: MEPGridOptions;

  @Output() addItemClicked: EventEmitter<boolean> = new EventEmitter();
  @Input() columnOptions: MEPColumnOptions[];

  @Input() set isAddListItemOpen(value: boolean) {
    if (!value) {
      this.mepGrid?.dxGrid.instance.refresh();
    }
  }
  @Input() isAddItemToListEnabled: boolean;
  @Input() isCreateItemEnabled: boolean;

  @ViewChild(MEPGridComponent) mepGrid: MEPGridComponent;

  constructor(
    private translocoService: TranslocoService,
    private toastService: MepToastService,
    private dialogService: MepDialogService,
    private contentListGridFacade: ContentListGridFacade,
    private customStoreProviderService: CustomStoreProviderService,
    private itemResolverProvider: ListItemResolverProvider
  ) {}

  ngOnInit(): void {
    this.configureGridOptions();

    this.contentListGridFacade.selectedList$.pipe(takeUntil(this.unsubscribe$)).subscribe((list) => {
      this.selectedListId = list?.id;
      this.isReadonlyContentList$.next(list?.isSeeded);
      this.mepGrid?.dxGrid.instance.refresh();
    });
  }

  private configureGridOptions() {
    this.gridOptions = createGridOptions({
      columns: this.columnOptions,
      editing: createEditingOptions({
        allowAdding: this.isCreateItemEnabled,
        mode: 'cell',
        allowUpdating: this.isCreateItemEnabled,
        selectTextOnEditStart: true,
      }),
    });
    this.gridOptions.onSelectionChanged = (e) => {
      console.log(e);
      this.isDeleteButtonDisabled$.next(e.selectedRowKeys.length != 1);
      this.selectedItemId = e.selectedRowKeys.length > 0 ? e.selectedRowKeys[0].id : null;
    }
    this.gridOptions.selection = createSelectionOptions({ 
      showRowSelector: this.isCreateItemEnabled
    });
    this.gridOptions.dataSource = this.customStoreProviderService.createCustomStore(() => this.selectedListId);
    this.gridOptions.toolbarOptions.visible = true;
    this.gridOptions.scrolling.showScrollbar = 'onHover';
    this.gridOptions.onEditCanceled = (e) => {
      if (e.changes.some((change) => change.type === 'insert')) {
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

    // HON-25599: Improve encapsulation of toolbar configuration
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

    this.gridOptions.noDataInfoGraphic = {
      imageSrc: 'assets/estimation/images/sad-faces.svg',
      title: this.translocoService.translate(`${featureScopeName}.contentListsGrid.noItems`),
      message: this.translocoService.translate(`${featureScopeName}.contentListsGrid.noItemsDescription`),
      showOnlyOnInitialLoad: false,
    };
  }

  // TODO: Create ticket to split this function or perhaps move responsbility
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
        this.contentListGridFacade.itemDeleted(this.selectedListId, this.selectedItemId);
      }
    });

    this.contentListGridFacade.itemDeletedSuccess$.pipe(take(1)).subscribe(() => {
      this.mepGrid.dxGrid.instance.refresh();
      this.toastService.success(
        this.translocoService.translate(`${featureScopeName}.contentListsGrid.itemDeletedSuccess`)
      );
    });

    this.contentListGridFacade.itemDeletedFailure$.pipe(take(1)).subscribe(() => {
      this.toastService.error(
        this.translocoService.translate(`${featureScopeName}.contentListsGrid.itemDeletedFailure`)
      );
    });
  }

  ngOnDestroy(): void {
    this.unsubscribe$.next();
  }
}
