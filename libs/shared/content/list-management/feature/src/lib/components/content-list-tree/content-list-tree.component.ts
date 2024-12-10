import {
  Component,
  EventEmitter,
  Input,
  OnChanges,
  OnInit,
  Output,
  Signal,
  SimpleChanges,
  TemplateRef,
  ViewChild,
  WritableSignal,
  computed,
  input,
  signal,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import {
  ContentListFacade,
  ContentListItemFacade,
  ContextFacade,
} from '@hcworkspace/shared/content/list-management/data-access';
import { ContentList, listAddedEvent, listEditedEvent } from '@hcworkspace/shared/content/list-management/model';
import { MepDialogService, createDialogOptions } from '@hcworkspace/shared/user-interface/mep-dialog';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
import {
  MEPToolbarItem,
  getAddToolbarItem,
  getDefaultCustomButtonToolbarItem,
  getDeleteToolbarItem,
  getEditToolbarItem,
} from '@hcworkspace/shared/user-interface/mep-toolbar';
import { TranslocoService } from '@ngneat/transloco';
import ArrayStore from 'devextreme/data/array_store';
import DataSource from 'devextreme/data/data_source';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { featureScopeName } from '../../transloco.scope';
import { SelectionChangedEvent } from 'devextreme/ui/tree_list';
import { OperationToastService } from '../../services/operation-toast.service';

@Component({
  selector: 'mep-content-list-tree',
  templateUrl: './content-list-tree.component.html',
  styleUrls: ['./content-list-tree.component.scss'],
})
export class ContentListTreeComponent implements OnInit, OnChanges {
  @Input() categories: string[];
  @Input() isListManagementDisabled: boolean = false;
  @Input() isSelectionChangeDisabled: boolean = false;

  // This input was added to avoid duplicated data field attributes for multiple components in E2E tests.
  // For example, the content list tree and the mep grid have the same data field 'description', which causes issues in E2E tests.
  @Input() customDataTestField: string = undefined;
  isImportEnabled = input(false);

  @Output() importItemsClicked: EventEmitter<void> = new EventEmitter();
  @Output() dropElementToList: EventEmitter<any> = new EventEmitter();
  @ViewChild('notificationsTemplate', { static: true }) notificationsTemplate: TemplateRef<any>;

  isListManagementDisabledSignal = signal(false); // Can be removed once input signals are available
  isListSelected = signal(false);
  isListReadOnly = signal(false);
  sanitizedItemsCount: Signal<number>;
  contentListTreeDataSource: DataSource;
  noDataText: string;
  selectedList: ContentList;
  selectedRowKeys: string[] = [];
  toolbarItems = [];
  isManageListPopUpVisible = false;
  isEditModeEnabled = false;
  expandedRowKeys: string[] = [];
  isSpinnerVisible$: Observable<boolean>;
  isPopupVisible: WritableSignal<boolean> = signal(false);
  isSanitizedContentShown: Signal<boolean> = signal(false);

  private readonly trimbleRecommendationsListDescription = 'Trimble Recommendations';

  constructor(
    private toastService: MepToastService,
    private operationToastService: OperationToastService,
    private dialogService: MepDialogService,
    private translocoService: TranslocoService,
    private contentListFacade: ContentListFacade,
    private contentListItemFacade: ContentListItemFacade,
    private contextFacade: ContextFacade
  ) {
    this.onAdd = this.onAdd.bind(this);

    this.noDataText = this.translocoService.translate(`${featureScopeName}.contentListsTree.noData`);
    this.contentListFacade.lists$.pipe(takeUntilDestroyed()).subscribe((lists) => {
      this.contentListTreeDataSource = new DataSource({
        store: new ArrayStore({
          key: 'id',
          data: lists,
        }),
      });
    });

    this.contentListFacade.selectedList$.pipe(takeUntilDestroyed()).subscribe((selectedList) => {
      this.selectedList = selectedList;
      this.isListSelected.set(!!selectedList);
      this.isListReadOnly.set(selectedList?.isSeeded);
      this.selectedRowKeys = [selectedList?.id];
    });

    this.contentListFacade.expandedListIds$.pipe(takeUntilDestroyed()).subscribe((expandedListIds) => {
      this.expandedRowKeys = expandedListIds;
    });

    this.isSpinnerVisible$ = this.contentListFacade.isSpinnerVisible$;

    this.operationToastService.toastOnOperationSuccess({
      created: {
        stream$: this.contentListFacade.listAddedSuccess$,
        translationKey: 'contentListsTree.listCreatedSuccess',
        action: () => (this.isManageListPopUpVisible = false),
      },
      updated: {
        stream$: this.contentListFacade.listRenamedSuccess$,
        translationKey: 'contentListsTree.listRenamedSuccess',
        action: () => (this.isManageListPopUpVisible = false),
      },
      deleted: {
        stream$: this.contentListFacade.listDeletedSuccess$,
        translationKey: 'contentListsTree.listDeletedSuccess',
        action: () => (this.expandedRowKeys = []),
      },
      moved: {
        stream$: this.contentListFacade.listMovedSuccess$,
        translationKey: 'contentListsTree.listMovedSuccess',
        action: () => (this.expandedRowKeys = []),
      },
    });

    this.operationToastService.toastOnOperationFailure({
      created: {
        stream$: this.contentListFacade.listAddedFailure$,
        translationKey: 'contentListsTree.listCreatedFailure',
      },
      updated: {
        stream$: this.contentListFacade.listRenamedFailure$,
        translationKey: 'contentListsTree.listRenamedFailure',
      },
      deleted: {
        stream$: this.contentListFacade.listDeletedFailure$,
        translationKey: 'contentListsTree.listDeletedFailure',
      },
      moved: {
        stream$: this.contentListFacade.listMovedFailure$,
        translationKey: 'contentListsTree.listMovedFailure',
      },
      movedDuplicateName: {
        stream$: this.contentListFacade.listMovedDuplicateNameFailure$,
        translationKey: 'contentListsTree.listMovedDuplicateNameFailure',
      },
    });

    this.contentListFacade.selectedList$.pipe(takeUntilDestroyed()).subscribe((selectedList) => {
      this.selectedList = selectedList;
      this.isListSelected.set(!!selectedList);
      this.isListReadOnly.set(selectedList?.isSeeded);
      this.selectedRowKeys = [selectedList?.id];
    });

    this.sanitizedItemsCount = this.contentListItemFacade.sanitizedItemsCount;
    this.isSanitizedContentShown = this.contextFacade.isSanitizedContentShown;
  }

  ngOnInit(): void {
    this.setupToolbarItems();
  }

  ngOnChanges(changes: SimpleChanges) {
    if (changes.categories) {
      this.contentListFacade.loadLists(changes.categories.currentValue);
    }

    if (changes.isListManagementDisabled) {
      this.isListManagementDisabledSignal.set(changes.isListManagementDisabled.currentValue);
    }
  }

  onSelectionChanged(e: SelectionChangedEvent) {
    if (e.selectedRowsData.length === 1 && e.selectedRowsData[0].id !== this.selectedList?.id) {
      if (this.isSelectionChangeDisabled) {
        e.component.selectRows(e.currentDeselectedRowKeys, false);
      } else {
        this.contentListFacade.listSelected(e.selectedRowsData[0]);
        e.component.navigateToRow(e.selectedRowKeys[0]);
      }
    }
  }

  onRowExpanded(e) {
    this.contentListFacade.listExpanded(e.key);
  }

  onRowCollapsed(e) {
    this.contentListFacade.listCollapsed(e.key);
  }

  isRowSelected(currentRowKey: string, tree: any) {
    return tree?.isRowSelected(currentRowKey);
  }

  onClosePopup() {
    this.isManageListPopUpVisible = false;
  }

  onListAdded(e: listAddedEvent) {
    const contentList = {
      description: e.description,
      parentId: e.isRootList ? null : this.selectedList?.id,
    } as ContentList;
    this.contentListFacade.listAdded(this.categories, contentList);
  }

  onListEdited(e: listEditedEvent) {
    this.contentListFacade.listRenamed(this.selectedList?.id, e.description);
  }

  onAdd(e) {
    const visibleRows = e.component.getVisibleRows();
    const destinationList = visibleRows[e.toIndex]?.data as ContentList;
    if (e.component.getNodeByKey(e.itemData.id)) {
      const sourceList = e.component.getNodeByKey(e.itemData.id).data as ContentList;
      let destinationListId: string;
      if (e.dropInsideItem) {
        destinationListId = destinationList?.id;
      } else {
        destinationListId = e.toIndex >= visibleRows.length ? null : destinationList?.parentId;
      }

      //cancel drop when destination folder is itself or its parent
      if (destinationListId === sourceList.id || destinationListId === sourceList.parentId) {
        e.cancel = true;
        return;
      }

      if (this.isListManagementDisabledSignal()) {
        e.cancel = true;
        return;
      }

      if (sourceList.isSeeded || destinationList?.isSeeded) {
        this.toastService.error(
          this.translocoService.translate(
            `${featureScopeName}.contentListsTree.${
              sourceList.isSeeded ? 'seededListMoveError' : 'listToSeededListMoveError'
            }`
          )
        );
        e.cancel = true;
        return;
      }

      this.moveList(sourceList.id, destinationListId);
    } else {
      this.dropElementToList.emit({ event: e, destinationList: destinationList });
    }
  }

  setCellDescription(cell: { data: ContentList; text: string }) {
    return cell.data.description === this.trimbleRecommendationsListDescription
      ? this.translocoService.translate(`${featureScopeName}.contentListsTree.trimbleRecommendations`)
      : cell.text;
  }

  customDescriptionSortValue(rowData: ContentList) {
    return rowData.isSeeded ? 0 : rowData.description;
  }

  onViewSanitizedItemsClicked() {
    this.contextFacade.showSanitizedContent();
    this.isPopupVisible.set(false);
  }

  onAcceptAllSanitizedItemsClicked() {
    this.isPopupVisible.set(false);
    const acceptAllDialog = `${featureScopeName}.sanitizedItemsNotification.acceptAllDialog`;
    const acceptAllDialogTitle = this.translocoService.translate(`${acceptAllDialog}.title`);
    const acceptAllDialogDescription = this.translocoService.translate(`${acceptAllDialog}.description`);
    const acceptAllDialogPrimaryButtonText = this.translocoService.translate(`${acceptAllDialog}.yesAccept`);
    const acceptAllDialogSecondaryButtonText = this.translocoService.translate(`${acceptAllDialog}.cancel`);

    const dialogOptions = createDialogOptions({
      title: acceptAllDialogTitle,
      message: acceptAllDialogDescription,
      primaryButtonText: acceptAllDialogPrimaryButtonText,
      secondaryButtonText: acceptAllDialogSecondaryButtonText,
    });

    const result = this.dialogService.customDialog(dialogOptions);
    result.afterClosed$.subscribe((acceptAllConfirmed) => {
      if (acceptAllConfirmed) {
        this.contextFacade.acceptAllSanitizedItems();
      }
      else {
        (document.querySelector('#sanitizedItemsButton') as HTMLElement).click();
      }
    });
  }

  private setupToolbarItems() {
    this.toolbarItems = [
      getDefaultCustomButtonToolbarItem({
        id: 'importItems',
        location: 'before',
        iconOnly: true,
        tooltip: signal(this.translocoService.translate(`${featureScopeName}.contentListsTree.toolbar.importItems`)),
        isDisabled: this.isListManagementDisabledSignal,
        isVisible: this.isImportEnabled,
        templateCssClass: 'ticons ticons-content_export',
        itemClicked: () => this.importItemsClicked.emit(),
      }),

      getDefaultCustomButtonToolbarItem({
        id: 'sanitizedItemsButton',
        location: 'before',
        iconOnly: true,
        tooltip: signal(this.translocoService.translate(`${featureScopeName}.contentListsTree.toolbar.sanitizedItems`)),
        isVisible: computed(() => this.isImportEnabled() && this.sanitizedItemsCount() >= 1),
        templateCssClass: 'ticons ticons-warning',
        templateClass: computed(() => this.contextFacade.isSanitizedContentShown() ? 'santitized-items-active' : ''),
        popupTemplateRef: this.notificationsTemplate,
        showPopupOnClick: true,
        isPopupVisible: this.isPopupVisible,
      }),

      getDeleteToolbarItem({
        id: 'deleteListButton',
        isDisabled: computed(
          () => !this.isListSelected() || this.isListReadOnly() || this.isListManagementDisabledSignal()
        ),
        tooltip: this.getDeleteTooltip(),
        itemClicked: (action: MEPToolbarItem) => {
          this.deleteList();
        },
      }),
      getEditToolbarItem({
        id: 'editListButton',
        text: this.translocoService.translate(`${featureScopeName}.contentListsGrid.toolbar.addItem`),
        isDisabled: computed(
          () => !this.isListSelected() || this.isListReadOnly() || this.isListManagementDisabledSignal()
        ),
        tooltip: this.getEditTooltip(),
        itemClicked: (action: MEPToolbarItem) => {
          this.isEditModeEnabled = true;
          this.isManageListPopUpVisible = true;
        },
      }),
      getAddToolbarItem({
        id: 'addListButton',
        text: this.translocoService.translate(`${featureScopeName}.contentListsGrid.toolbar.addItem`),
        isDisabled: computed(() => this.isListReadOnly() || this.isListManagementDisabledSignal()),
        tooltip: signal(this.translocoService.translate(`${featureScopeName}.contentListsTree.toolbar.addListTooltip`)),
        itemClicked: (action: MEPToolbarItem) => {
          this.isEditModeEnabled = false;
          this.isManageListPopUpVisible = true;
        },
      }),
    ] as MEPToolbarItem[];
  }

  // Convert to using pure signal over observable > signal
  private getEditTooltip() {
    const editTooltipSignal = signal('');
    this.contentListFacade.selectedList$
      .pipe(
        map((list) =>
          list
            ? this.translocoService.translate(
                `${featureScopeName}.contentListsTree.toolbar.${
                  list.isSeeded ? 'seededListTooltipDisabled' : 'editListTooltip'
                }`
              )
            : this.translocoService.translate(`${featureScopeName}.contentListsTree.toolbar.editListTooltipDisabled`)
        )
      )
      .subscribe((tooltip) => {
        editTooltipSignal.set(tooltip);
      });

    return editTooltipSignal.asReadonly();
  }

  private getDeleteTooltip() {
    const deleteTooltipSignal = signal('');
    this.contentListFacade.selectedList$
      .pipe(
        map((list) =>
          list
            ? this.translocoService.translate(
                `${featureScopeName}.contentListsTree.toolbar.${
                  list.isSeeded ? 'seededListTooltipDisabled' : 'deleteListTooltip'
                }`
              )
            : this.translocoService.translate(`${featureScopeName}.contentListsTree.toolbar.deleteListTooltipDisabled`)
        )
      )
      .subscribe((tooltip) => {
        deleteTooltipSignal.set(tooltip);
      });

    return deleteTooltipSignal.asReadonly();
  }

  private deleteList() {
    const deleteListTitle = `${featureScopeName}.contentListsTree.deleteListDialogTitle`;
    const deleteListDescription = `${featureScopeName}.contentListsTree.deleteListDialogDescription`;

    const dialogOptions = createDialogOptions({
      title: this.translocoService.translate(deleteListTitle),
      message: this.translocoService.translate(deleteListDescription),
      primaryButtonText: this.translocoService.translate('yesDelete'),
      secondaryButtonText: this.translocoService.translate('cancelButton'),
    });

    const result = this.dialogService.customDialog(dialogOptions);
    result.afterClosed$.subscribe((deleteConfirmed) => {
      if (deleteConfirmed) {
        this.contentListFacade.listDeleted(this.selectedList?.id);
      }
    });
  }

  private moveList(listId: string, destinationFolderId: string) {
    this.contentListFacade.listMoved(listId, destinationFolderId);
  }
}
