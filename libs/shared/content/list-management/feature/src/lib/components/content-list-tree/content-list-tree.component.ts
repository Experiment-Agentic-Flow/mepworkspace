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
  effect,
  input,
  signal,
  ChangeDetectionStrategy,
} from '@angular/core';
import {
  ContentListFacade,
  ContentListItemFacade,
  ContextFacade,
  ScopeService,
} from '@hcworkspace/shared/content/list-management/data-access';
import {
  ContentList,
  ImportOption,
  listAddedEvent,
  listEditedEvent,
} from '@hcworkspace/shared/content/list-management/model';
import { MepDialogService, createDialogOptions } from '@hcworkspace/shared/user-interface/mep-dialog';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
import {
  DropDownButtonItem,
  MEPToolbarItem,
  defaultAddDropDownButtonItem,
  getAddToolbarItem,
  getDefaultCustomButtonToolbarItem,
  getDefaultCustomHtmlToolbarItem,
  getDeleteToolbarItem,
  getEditToolbarItem,
} from '@hcworkspace/shared/user-interface/mep-toolbar';
import { TranslocoService } from '@jsverse/transloco';
import ArrayStore from 'devextreme/data/array_store';
import DataSource from 'devextreme/data/data_source';
import { featureScopeName } from '../../transloco.scope';
import { SelectionChangedEvent } from 'devextreme/ui/tree_list';
import { OperationToastService } from '../../services/operation-toast.service';
import { DxTreeListTypes } from 'devextreme-angular/ui/tree-list';

@Component({
  selector: 'mep-content-list-tree',
  templateUrl: './content-list-tree.component.html',
  styleUrls: ['./content-list-tree.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class ContentListTreeComponent implements OnInit, OnChanges {
  @Input() isListManagementDisabled: boolean = false;
  @Input() isSelectionChangeDisabled: boolean = false;
  @Input() customAddActions: DropDownButtonItem[] = [];
  @Input() scope: string;

  // This input was added to avoid duplicated data field attributes for multiple components in E2E tests.
  // For example, the content list tree and the mep grid have the same data field 'description', which causes issues in E2E tests.
  @Input() customDataTestField: string = undefined;
  isImportAccubidClassicEnabled = input<boolean>(false);
  isImportCsvFileEnabled = input<boolean>(false);
  entityId = input<string | undefined>(undefined);
  categories = input<string[]>([]);
  enableCustomMovement = input<boolean>(false); // This input was added for component consumers which want to handle the movement of lists themselves instead of the component handling it.
  isDeleteDisabled = input<boolean>(false);
  deleteDisabledTooltip = input<string>('');
  @Output() importItemsClicked: EventEmitter<ImportOption> = new EventEmitter();
  @Output() dropElementToList: EventEmitter<any> = new EventEmitter();
  @Output() customAddActionClicked: EventEmitter<MEPToolbarItem> = new EventEmitter();
  @ViewChild('importDropdownTemplate', { static: true }) importDropdownTemplate: TemplateRef<any>;
  @ViewChild('notificationsTemplate', { static: true }) notificationsTemplate: TemplateRef<any>;

  isListManagementDisabledSignal = signal(false); // Can be removed once input signals are available
  isListSelected = signal(false);
  isListReadOnly = signal(false);
  sanitizedItemsCount: Signal<number>;
  contentListTreeDataSource: WritableSignal<DataSource>;
  noDataText: string;
  selectedList: Signal<ContentList>;
  selectedRowKeys = signal([]);
  toolbarItems = [];
  isManageListPopUpVisible = false;
  isEditModeEnabled = false;
  expandedRowKeys: string[] = [];
  isSpinnerVisible = signal(false);
  isPopupVisible: WritableSignal<boolean> = signal(false);
  isSanitizedContentShown: Signal<boolean> = signal(false);
  isOrderingEnabled: Signal<boolean> = signal(false);
  importDropdownButtonText: string;
  importDropdownItems: Signal<DropDownButtonItem[]>;

  private readonly trimbleRecommendationsListDescription = 'Trimble Recommendations';

  constructor(
    private toastService: MepToastService,
    private operationToastService: OperationToastService,
    private dialogService: MepDialogService,
    private translocoService: TranslocoService,
    private contentListFacade: ContentListFacade,
    private contentListItemFacade: ContentListItemFacade,
    private contextFacade: ContextFacade,
    private scopeService: ScopeService
  ) {
    this.onAdd = this.onAdd.bind(this);
    this.onReorder = this.onReorder.bind(this);

    this.noDataText = this.translocoService.translate(`${featureScopeName}.contentListsTree.noData`);
    this.importDropdownButtonText = this.translocoService.translate(
      `${featureScopeName}.contentListsTree.toolbar.import`
    );
    this.selectedList = this.contentListFacade.selectedList;
    this.isListSelected = computed(() => !!this.contentListFacade.selectedList()) as any;
    this.isListReadOnly = computed(() => this.contentListFacade.selectedList()?.isSeeded) as any;
    this.selectedRowKeys = computed(() => [this.contentListFacade.selectedList()?.id]) as any;
    this.contentListTreeDataSource = computed(
      () => new DataSource({ store: new ArrayStore({ key: 'id', data: this.contentListFacade.lists() }) })
    ) as any;
    this.importDropdownItems = computed(() => {
      const items: DropDownButtonItem[] = [
        {
          id: ImportOption.csvImport,
          text: this.translocoService.translate(`${featureScopeName}.contentListsTree.toolbar.csv`),
        },
      ];

      if (this.isImportAccubidClassicEnabled()) {
        items.unshift({
          id: ImportOption.accubidClassicImport,
          text: this.translocoService.translate(`${featureScopeName}.contentListsTree.toolbar.accubidClassic`),
        });
      }

      return items;
    });

    effect(() => {
      const categories = this.categories();
      const entityId = this.entityId();

      this.contentListFacade.loadLists(categories, entityId);
    });

    effect(() => (this.expandedRowKeys = this.contentListFacade.expandedListIds()));

    this.isSpinnerVisible = this.contentListFacade.isSpinnerVisible as any;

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

    this.sanitizedItemsCount = this.contentListItemFacade.sanitizedItemsCount;
    this.isSanitizedContentShown = this.contextFacade.isSanitizedContentShown;
    this.isOrderingEnabled = this.contextFacade.isOrderedContentShown;
  }

  ngOnInit(): void {
    this.scopeService.setScope(this.scope);
    this.setupToolbarItems();
  }

  ngOnChanges(changes: SimpleChanges) {
    if (changes.isListManagementDisabled) {
      this.isListManagementDisabledSignal.set(changes.isListManagementDisabled.currentValue);
    }
  }

  onSelectionChanged(e: SelectionChangedEvent) {
    if (e.selectedRowsData.length === 1 && e.selectedRowsData[0].id !== this.selectedList()?.id) {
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
      parentId: e.isRootList ? null : this.selectedList()?.id,
      entityId: this.entityId(),
    } as ContentList;

    this.contentListFacade.listAdded(this.categories(), contentList);
  }

  onListEdited(e: listEditedEvent) {
    this.contentListFacade.listRenamed(this.selectedList()?.id, e.description);
  }

  onAdd(e: DxTreeListTypes.RowDraggingChangeEvent) {
    this.handleDragAndDrop(e);
  }

  onReorder(e: DxTreeListTypes.RowDraggingChangeEvent) {
    this.handleDragAndDrop(e);
  }

  private handleDragAndDrop(e: DxTreeListTypes.RowDraggingChangeEvent) {
    const itemToMove = e.itemData as ContentList;
    const visibleRows = e.component.getVisibleRows();
    const destinationList = visibleRows[e.toIndex]?.data as ContentList;

    if (this.isListManagementDisabledSignal()) {
      e.cancel = true;
      return;
    }

    if (!e.component.getNodeByKey(e.itemData.id)) {
      if (this.enableCustomMovement()) {
        this.dropElementToList.emit({ event: e, destinationList: destinationList });
      } else {
        this.moveListItemToAnotherList(e, destinationList);
      }
      return;
    }

    if (e.dropInsideItem) {
      this.handleDropInsideItem(e, itemToMove);
      return;
    }

    // DevExtreme 25.2: when dragging downward, toIndex now references the row
    // above the drop position instead of below it. Increment to restore the
    // previous behavior expected by handleMove.
    const adjustedToIndex = e.fromIndex < e.toIndex ? e.toIndex + 1 : e.toIndex;

    this.handleMove(e, itemToMove, adjustedToIndex);
  }

  private handleDropInsideItem(e: DxTreeListTypes.RowDraggingChangeEvent, itemToMove: ContentList) {
    const destinationListId = e.component.getKeyByRowIndex(e.toIndex);
    const destinationList = e.component.getNodeByKey(destinationListId).data as ContentList;

    if (destinationListId === itemToMove.id) {
      e.cancel = true;
      return;
    }

    if (itemToMove.isSeeded || destinationList?.isSeeded) {
      this.showErrorToast(itemToMove.isSeeded, destinationList?.isSeeded, false);
      e.cancel = true;
      return;
    }

    this.contentListFacade.listMoved(itemToMove.id, null, null, destinationListId);
  }

  private handleMove(e: DxTreeListTypes.RowDraggingChangeEvent, itemToMove: ContentList, adjustedToIndex: number) {
    const lowerBoundKey = e.component.getKeyByRowIndex(adjustedToIndex - 1);
    const upperBoundKey = e.component.getKeyByRowIndex(adjustedToIndex);
    const lowerBoundList = e.component.getNodeByKey(lowerBoundKey);
    const upperBoundList = e.component.getNodeByKey(upperBoundKey);

    if (itemToMove.isSeeded || upperBoundList?.data.isSeeded) {
      this.showErrorToast(itemToMove.isSeeded, false, upperBoundList?.data.isSeeded);
      e.cancel = true;
      return;
    }

    this.moveListBasedOnLevel(itemToMove, lowerBoundList, upperBoundList);
  }

  private moveListBasedOnLevel(
    itemToMove: ContentList,
    lowerBoundList: DxTreeListTypes.Node,
    upperBoundList: DxTreeListTypes.Node
  ) {
    if (lowerBoundList?.data.isSeeded) {
      this.contentListFacade.listMoved(itemToMove.id, null, upperBoundList?.data.id, upperBoundList?.data.parentId);
      return;
    }

    if (lowerBoundList?.level < upperBoundList?.level) {
      this.contentListFacade.listMoved(itemToMove.id, null, upperBoundList?.data.id, upperBoundList?.data.parentId);
    } else if (lowerBoundList?.level > upperBoundList?.level) {
      this.contentListFacade.listMoved(itemToMove.id, lowerBoundList?.data.id, null, lowerBoundList?.data.parentId);
    } else {
      this.contentListFacade.listMoved(
        itemToMove.id,
        lowerBoundList?.data.id,
        upperBoundList?.data.id,
        lowerBoundList?.data.parentId
      );
    }
  }

  private moveListItemToAnotherList(e: DxTreeListTypes.RowDraggingChangeEvent, destinationList: ContentList) {
    //Moving the item to the same list or to a seeded list is not allowed
    if (!Boolean(destinationList) || destinationList.id === e.itemData.listId || destinationList?.isSeeded) {
      if (destinationList?.isSeeded) {
        this.toastService.error(
          this.translocoService.translate(`${featureScopeName}.contentListsTree.listItemToSeededListMoveError`)
        );
      }

      e.cancel = true;
      return;
    }

    this.contentListItemFacade.itemUpdated(e.itemData.listId, e.itemData.id, { listId: destinationList.id });
  }

  private showErrorToast(movedSeededList: boolean, movedIntoSeededList: boolean, movedAboveSeededList: boolean) {
    if (movedSeededList) {
      this.toastService.error(
        this.translocoService.translate(`${featureScopeName}.contentListsTree.seededListMoveError`)
      );
      return;
    }
    if (movedIntoSeededList) {
      this.toastService.error(
        this.translocoService.translate(`${featureScopeName}.contentListsTree.listToSeededListMoveError`)
      );
      return;
    }
    if (movedAboveSeededList) {
      this.toastService.error(
        this.translocoService.translate(`${featureScopeName}.contentListsTree.listAboveSeededListMoveError`)
      );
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

  customOrderKeySortValue(rowData: ContentList) {
    return rowData.orderKey;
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
      } else {
        (document.querySelector('#sanitizedItemsButton') as HTMLElement).click();
      }
    });
  }

  onImportOptionClicked(importOptionSelected: DropDownButtonItem) {
    this.importItemsClicked.emit(importOptionSelected.id as ImportOption);
  }

  private setupToolbarItems() {
    this.toolbarItems = [
      getDefaultCustomButtonToolbarItem({
        id: 'sanitizedItemsButton',
        location: 'before',
        iconOnly: true,
        tooltip: signal(this.translocoService.translate(`${featureScopeName}.contentListsTree.toolbar.sanitizedItems`)),
        isVisible: computed(
          () =>
            (this.isImportAccubidClassicEnabled() || this.isImportCsvFileEnabled()) && this.sanitizedItemsCount() >= 1
        ),
        templateCssClass: 'ticons ticons-warning',
        templateClass: computed(() => (this.contextFacade.isSanitizedContentShown() ? 'santitized-items-active' : '')),
        popupTemplateRef: this.notificationsTemplate,
        showPopupOnClick: true,
        isPopupVisible: this.isPopupVisible,
      }),

      getDeleteToolbarItem({
        id: 'deleteListButton',
        isDisabled: computed(
          () =>
            !this.isListSelected() ||
            this.isListReadOnly() ||
            this.isListManagementDisabledSignal() ||
            this.isDeleteDisabled()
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
    ] as MEPToolbarItem[];

    this.toolbarItems.unshift(
      this.isImportCsvFileEnabled()
        ? getDefaultCustomHtmlToolbarItem({
            id: 'importDropdown',
            location: 'before',
            isVisible: signal(true),
            htmlTemplateRef: this.importDropdownTemplate,
          })
        : getDefaultCustomButtonToolbarItem({
            id: 'importItems',
            location: 'before',
            iconOnly: true,
            tooltip: signal(
              this.translocoService.translate(`${featureScopeName}.contentListsTree.toolbar.importItems`)
            ),
            isDisabled: this.isListManagementDisabledSignal,
            isVisible: this.isImportAccubidClassicEnabled,
            templateCssClass: 'ticons ticons-content_export',
            itemClicked: () => this.importItemsClicked.emit(ImportOption.accubidClassicImport),
          })
    );

    if (this.customAddActions?.length > 0) {
      this.toolbarItems.push({
        ...defaultAddDropDownButtonItem,
        id: 'addListDropDownButton',
        items: [
          {
            id: 'addList',
            text: this.translocoService.translate(`${featureScopeName}.contentListsTree.toolbar.createList`),
            iconClass: 'ticons ticons-add',
            itemClicked: (action) => {
              this.isEditModeEnabled = false;
              this.isManageListPopUpVisible = true;
              this.customAddActionClicked.emit(action);
            },
          },
          ...this.customAddActions.map((item) => ({
            ...item,
            itemClicked: (action) => {
              this.customAddActionClicked.emit(action);
            },
          })),
        ],
      });
    } else {
      this.toolbarItems.push(
        getAddToolbarItem({
          id: 'addListButton',
          text: this.translocoService.translate(`${featureScopeName}.contentListsGrid.toolbar.addItem`),
          isDisabled: computed(() => this.isListReadOnly() || this.isListManagementDisabledSignal()),
          tooltip: signal(
            this.translocoService.translate(`${featureScopeName}.contentListsTree.toolbar.addListTooltip`)
          ),
          itemClicked: (action: MEPToolbarItem) => {
            this.isEditModeEnabled = false;
            this.isManageListPopUpVisible = true;
          },
        })
      );
    }
  }

  // Convert to using pure signal over observable > signal
  private getEditTooltip() {
    return computed(() =>
      this.contentListFacade.selectedList()
        ? this.translocoService.translate(
            `${featureScopeName}.contentListsTree.toolbar.${
              this.contentListFacade.selectedList().isSeeded ? 'seededListTooltipDisabled' : 'editListTooltip'
            }`
          )
        : this.translocoService.translate(`${featureScopeName}.contentListsTree.toolbar.editListTooltipDisabled`)
    );
  }

  private getDeleteTooltip() {
    return computed(() => {
      const selectedList = this.contentListFacade.selectedList();
      if (!selectedList) {
        return this.translocoService.translate(
          `${featureScopeName}.contentListsTree.toolbar.deleteListTooltipDisabled`
        );
      }
      if (selectedList.isSeeded) {
        return this.translocoService.translate(
          `${featureScopeName}.contentListsTree.toolbar.seededListTooltipDisabled`
        );
      }
      if (this.isDeleteDisabled()) {
        return this.deleteDisabledTooltip();
      }
      return this.translocoService.translate(`${featureScopeName}.contentListsTree.toolbar.deleteListTooltip`);
    });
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
        this.contentListFacade.listDeleted(this.selectedList()?.id);
      }
    });
  }
}
