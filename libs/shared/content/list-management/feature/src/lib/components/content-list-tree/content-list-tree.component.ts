import { Component, Input, OnInit, OnChanges, SimpleChanges } from '@angular/core';
import { ContentListTreeFacade } from '@hcworkspace/shared/content/list-management/data-access';
import { TranslocoService } from '@ngneat/transloco';
import DataSource from 'devextreme/data/data_source';
import ArrayStore from 'devextreme/data/array_store';
import { ContentList, listAddedEvent, listEditedEvent } from '@hcworkspace/shared/content/list-management/model';
import {
  MEPToolbarItem,
  createToolbarItem,
  defaultAddToolbarItem,
  defaultDeleteToolbarItem,
  defaultEditToolbarItem,
} from '@hcworkspace/shared/user-interface/mep-toolbar';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
import { MepDialogService, createDialogOptions } from '@hcworkspace/shared/user-interface/mep-dialog';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { map, take } from 'rxjs/operators';
import { featureScopeName } from '../../transloco.scope';
import { Observable } from 'rxjs';

@Component({
  selector: 'mep-content-list-tree',
  templateUrl: './content-list-tree.component.html',
  styleUrls: ['./content-list-tree.component.scss'],
  providers: [ContentListTreeFacade],
})
export class ContentListTreeComponent implements OnInit, OnChanges {
  @Input() categories: string[];

  contentListTreeDataSource: DataSource;
  noDataText: string;
  selectedList: ContentList;
  toolbarItems = [];
  isManageListPopUpVisible = false;
  isEditModeEnabled = false;
  expandedRowKeys: string[] = [];
  isSpinnerVisible$: Observable<boolean>;
  private readonly trimbleRecommendationsListDescription = 'Trimble Recommendations';

  constructor(
    private toastService: MepToastService,
    private dialogService: MepDialogService,
    private translocoService: TranslocoService,
    private contentListTreeFacade: ContentListTreeFacade
  ) {
    this.onAdd = this.onAdd.bind(this);

    this.noDataText = this.translocoService.translate(`${featureScopeName}.contentListsTree.noData`);

    this.contentListTreeFacade.lists$.pipe(takeUntilDestroyed()).subscribe((lists) => {
      this.contentListTreeDataSource = new DataSource({
        store: new ArrayStore({
          key: 'id',
          data: lists,
        }),
      });
    });

    this.contentListTreeFacade.selectedList$.pipe(takeUntilDestroyed()).subscribe((selectedList) => {
      this.selectedList = selectedList;
    });

    this.contentListTreeFacade.expandedListIds$.pipe(takeUntilDestroyed()).subscribe((expandedListIds) => {
      this.expandedRowKeys = expandedListIds;
    });

    this.isSpinnerVisible$ = this.contentListTreeFacade.isSpinnerVisible$;

    this.setupToolbarItems();
  }

  ngOnInit(): void {
    this.contentListTreeFacade.loadLists(this.categories);
  }

  ngOnChanges(changes: SimpleChanges) {
    this.contentListTreeFacade.loadLists(changes.categories.currentValue);
  }

  onSelectionChanged(e) {
    const selectedRowData: any[] = e.selectedRowsData;
    if (selectedRowData.length === 1 && selectedRowData[0].id !== this.selectedList?.id) {
      this.contentListTreeFacade.listSelected(selectedRowData[0]);
      e.component.navigateToRow(e.selectedRowKeys[0]);
    }
  }

  onRowExpanded(e) {
    this.contentListTreeFacade.listExpanded(e.key);
  }

  onRowCollapsed(e) {
    this.contentListTreeFacade.listCollapsed(e.key);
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
    this.contentListTreeFacade.listAdded(this.categories, contentList);
    this.contentListTreeFacade.listAddedSuccess$.pipe(take(1)).subscribe(() => {
      this.isManageListPopUpVisible = false;
      this.toastService.success(
        this.translocoService.translate(`${featureScopeName}.contentListsTree.listCreatedSuccess`)
      );
    });

    this.contentListTreeFacade.listAddedFailure$.pipe(take(1)).subscribe(() => {
      this.toastService.error(
        this.translocoService.translate(`${featureScopeName}.contentListsTree.listCreatedFailure`)
      );
    });
  }

  onListEdited(e: listEditedEvent) {
    this.contentListTreeFacade.listRenamed(this.selectedList.id, e.description);

    this.contentListTreeFacade.listRenamedSuccess$.pipe(take(1)).subscribe(() => {
      this.isManageListPopUpVisible = false;
      this.toastService.success(
        this.translocoService.translate(`${featureScopeName}.contentListsTree.listRenamedSuccess`)
      );
    });

    this.contentListTreeFacade.listRenamedFailure$.pipe(take(1)).subscribe(() => {
      this.toastService.error(
        this.translocoService.translate(`${featureScopeName}.contentListsTree.listRenamedFailure`)
      );
    });
  }

  onAdd(e) {
    const visibleRows = e.component.getVisibleRows();
    const sourceList = e.component.getNodeByKey(e.itemData.id).data as ContentList;
    const destinationList = visibleRows[e.toIndex]?.data as ContentList;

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
  }

  setCellDescription(cell: { data: ContentList; text: string }) {
    return cell.data.description === this.trimbleRecommendationsListDescription
      ? this.translocoService.translate(`${featureScopeName}.contentListsTree.trimbleRecommendations`)
      : cell.text;
  }

  private setupToolbarItems() {
    this.toolbarItems = [
      createToolbarItem({
        ...defaultDeleteToolbarItem,
        id: 'deleteListButton',
        disableItem$: this.contentListTreeFacade.selectedList$.pipe(map((list) => !Boolean(list) || list.isSeeded)),
        tooltipText$: this.contentListTreeFacade.selectedList$.pipe(
          map((list) =>
            list
              ? this.translocoService.translate(
                  `${featureScopeName}.contentListsTree.toolbar.${
                    list.isSeeded ? 'seededListTooltipDisabled' : 'deleteListTooltip'
                  }`
                )
              : this.translocoService.translate(
                  `${featureScopeName}.contentListsTree.toolbar.deleteListTooltipDisabled`
                )
          )
        ),
        itemClicked: (action: MEPToolbarItem) => {
          this.deleteList();
        },
      }),
      {
        ...defaultEditToolbarItem,
        id: 'editListButton',
        disableItem$: this.contentListTreeFacade.selectedList$.pipe(map((list) => !Boolean(list) || list.isSeeded)),
        tooltipText$: this.contentListTreeFacade.selectedList$.pipe(
          map((list) =>
            list
              ? this.translocoService.translate(
                  `${featureScopeName}.contentListsTree.toolbar.${
                    list.isSeeded ? 'seededListTooltipDisabled' : 'editListTooltip'
                  }`
                )
              : this.translocoService.translate(`${featureScopeName}.contentListsTree.toolbar.editListTooltipDisabled`)
          )
        ),
        itemClicked: (action: MEPToolbarItem) => {
          this.isEditModeEnabled = true;
          this.isManageListPopUpVisible = true;
        },
      },
      createToolbarItem({
        ...defaultAddToolbarItem,
        id: 'addListButton',
        disableItem$: this.contentListTreeFacade.selectedList$.pipe(map((list) => list?.isSeeded)),
        tooltipText$: this.contentListTreeFacade.selectedList$.pipe(
          map((list) =>
            this.translocoService.translate(
              `${featureScopeName}.contentListsTree.toolbar.${
                list?.isSeeded ? 'seededListTooltipDisabled' : 'addListTooltip'
              }`
            )
          )
        ),
        itemClicked: (action: MEPToolbarItem) => {
          this.isEditModeEnabled = false;
          this.isManageListPopUpVisible = true;
        },
      }),
    ] as MEPToolbarItem[];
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
        this.contentListTreeFacade.listDeleted(this.selectedList.id);
      }
    });

    this.contentListTreeFacade.listDeletedSuccess$.pipe(take(1)).subscribe(() => {
      this.expandedRowKeys = [];
      this.toastService.success(
        this.translocoService.translate(`${featureScopeName}.contentListsTree.listDeletedSuccess`)
      );
    });

    this.contentListTreeFacade.listDeletedFailure$.pipe(take(1)).subscribe(() => {
      this.toastService.error(
        this.translocoService.translate(`${featureScopeName}.contentListsTree.listDeletedFailure`)
      );
    });
  }

  private moveList(listId: string, destinationFolderId: string) {
    this.contentListTreeFacade.listMoved(listId, destinationFolderId);

    this.contentListTreeFacade.listMovedSuccess$.pipe(take(1)).subscribe(() => {
      this.expandedRowKeys = [];
      this.toastService.success(
        this.translocoService.translate(`${featureScopeName}.contentListsTree.listMovedSuccess`)
      );
    });

    this.contentListTreeFacade.listMovedFailure$.pipe(take(1)).subscribe(() => {
      this.toastService.error(this.translocoService.translate(`${featureScopeName}.contentListsTree.listMovedFailure`));
    });

    this.contentListTreeFacade.listMovedDuplicateNameFailure$.pipe(take(1)).subscribe(() => {
      this.toastService.error(
        this.translocoService.translate(`${featureScopeName}.contentListsTree.listMovedDuplicateNameFailure`)
      );
    });
  }
}
