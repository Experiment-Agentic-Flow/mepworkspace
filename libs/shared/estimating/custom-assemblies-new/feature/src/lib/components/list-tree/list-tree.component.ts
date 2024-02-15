import { AfterViewInit, Component, Inject, Input, OnDestroy, OnInit, TemplateRef, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { combineLatest, Subject } from 'rxjs';
import { filter, map, switchMap, take, takeUntil } from 'rxjs/operators';
import { TranslocoDirective, TranslocoService, TRANSLOCO_SCOPE, ProviderScope } from '@ngneat/transloco';

import ArrayStore from 'devextreme/data/array_store';
import DataSource from 'devextreme/data/data_source';
import { DxoAppointmentDraggingComponent } from 'devextreme-angular/ui/nested';
import { DxPopupComponent, DxTemplateModule, DxTreeListComponent, DxTreeListModule } from 'devextreme-angular';

import { AssembliesFacade } from '@hcworkspace/shared/estimating/custom-assemblies-new/data-access';
import { createDialogOptions, MepDialogService } from '@hcworkspace/shared/user-interface/mep-dialog';
import {  createToolbarItem,  defaultAddToolbarItem,  defaultDeleteToolbarItem,
  defaultEditToolbarItem,  MEPToolbarItem,  SharedUserInterfaceMepToolbarModule,
} from '@hcworkspace/shared/user-interface/mep-toolbar';
import { SharedUserInterfaceMepSpinnerModule } from '@hcworkspace/shared/user-interface/mep-spinner';

import { featureScopeFactory, featureScopeName } from '../../transloco.scope';
import { ManageListComponent } from '../manage-list/manage-list.component';
import { ListCategories, UiContentList } from '@hcworkspace/shared/estimating/custom-assemblies-new/model';

export const ROOT_FOLDER = 'root';
@Component({
  standalone: true,
  imports: [
    TranslocoDirective,
    CommonModule,
    DxTreeListModule,
    ManageListComponent,
    DxTemplateModule,
    SharedUserInterfaceMepToolbarModule,
    SharedUserInterfaceMepSpinnerModule,
  ],
  providers: [
    {
      provide: TRANSLOCO_SCOPE,
      useFactory: featureScopeFactory,
      multi: true,
    }
  ],
  selector: 'mep-list-tree',
  templateUrl: './list-tree.component.html',
  styleUrls: ['./list-tree.component.scss'],

})
export class ListTreeComponent implements OnInit, AfterViewInit, OnDestroy {
  @ViewChild('treeList', { static: true }) treeList: DxTreeListComponent;
  @ViewChild(DxPopupComponent, { static: true }) manageListPopUp: DxPopupComponent;
  @ViewChild('searchPanel', { static: true }) searchPanel: TemplateRef<any>;
  @ViewChild('drag', { static: true }) drag: DxoAppointmentDraggingComponent;
  @Input() dragAndDropGroup = 'none';

  unsubscribe$ = new Subject<void>();
  assembliesListsDataSource: DataSource;
  toolbarItems = [];
  isManageListPopUpVisible = false;
  isSpinnerVisible = false;
  noDataText = '';
  listIdsToExpand: string[] = [];
  selectedList: UiContentList;
  isEditList = false;
  rootValue = '';
  categories: ListCategories;
  selectedAssemblyId: string;
  private draggedListId: string;
  lists: UiContentList[];
  translationScope: ProviderScope;

  constructor(
    private translocoService: TranslocoService,
    private assembliesFacade: AssembliesFacade,
    private mepDialog: MepDialogService,
    @Inject(TRANSLOCO_SCOPE) readonly translationScopes: ProviderScope[],
  ) {
    this.translationScope = translationScopes.find((x) => x.scope === featureScopeName);
    this.onAdd = this.onAdd.bind(this);
    this.onDragChange = this.onDragChange.bind(this);
    this.onDragEnd = this.onDragEnd.bind(this);
  }

  ngOnInit() {
    this.isSpinnerVisible = true;
    this.translocoService.selectTranslate('assembliesListsTree.noData', {}, this.translationScope).pipe(take(1))
    .subscribe((payload) => {
      this.noDataText = payload;
    });

    combineLatest([this.assembliesFacade.selectedCategories$, this.assembliesFacade.lists$])
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe(([categories, lists]) => {
        this.categories = categories;
        if (!lists.find((list) => list.industry === categories.industry)) {
          this.assembliesFacade.loadLists(categories, null);
          
        }
        this.lists = [...lists.filter((list) => list.industry === this.categories.industry)];
        this.assembliesListsDataSource = new DataSource({
          store: new ArrayStore({
            key: 'id',
            data: this.lists,
          }),
        });
      });

    this.setToolbarItems();

    this.assembliesFacade.selectedList$.pipe(takeUntil(this.unsubscribe$)).subscribe((selectedList) => {
      this.selectedList = selectedList;
    });
    this.assembliesFacade.selectedAssembly$
      .pipe(
        takeUntil(this.unsubscribe$),
        filter((selectedAssembly) => Boolean(selectedAssembly))
      )
      .subscribe((selectedAssembly) => (this.selectedAssemblyId = selectedAssembly.id));

    this.assembliesFacade.expandedListsKeys$.pipe(takeUntil(this.unsubscribe$)).subscribe((expandedListsKeys) => {
      this.listIdsToExpand = expandedListsKeys;
    });
  }

  ngAfterViewInit() {
    this.configureTree();
  }

  onContentReady() {
    this.isSpinnerVisible = false;
  }

  configureTree() {
    this.treeList.rowDragging = {
      group: this.dragAndDropGroup,
      onAdd: this.onAdd,
      onDragChange: this.onDragChange,
      onDragEnd: this.onDragEnd,
    };
  }

  isRowSelected(currentRowKey: string, tree: any) {
    return tree?.isRowSelected(currentRowKey);
  }

  onCellClick(e) {
    //if raw is already selected and Ctrl key is also pressed, stop propagation of the event and 'onSelectionChanged' won't be fired
    //this way is avoided deselecting a node with Ctrl+'mose_click on selected node'
    if (e.row?.isSelected && e.event.ctrlKey) {
      e.event.stopImmediatePropagation();
    }
  }

  onSelectionChanged(e) {
    const selectedRowData: any[] = e.selectedRowsData;
    if (selectedRowData.length === 1 && selectedRowData[0].id !== this.selectedList?.id) {
      this.assembliesFacade.selectedListChanged(selectedRowData[0]);
      //this is needed when the page is reached from a redirect, from assembly-builder with "Close" for ex.
      //because the selected list might be outside the view (somewhere down in the list)
      e.component.navigateToRow(e.selectedRowKeys[0]);
    }
  }

  onRowCollapsed(e) {
    this.assembliesFacade.removeExpandedListKey(e.key);
    const selectedRowData = this.treeList.instance.getSelectedRowsData();
    if (selectedRowData[0]) {
      if (selectedRowData[0].id === e.key) {
        return;
      }
      const isParent = this.isParentForNode(e.key, selectedRowData[0].parentId);
      if (isParent) {
        this.treeList.instance.selectRows(e.key, true);
        this.treeList.instance.deselectRows(selectedRowData[0].id);
      }
    }
  }

  isParentForNode(collapsedId, parentId) {
    let found = false;
    if (parentId === collapsedId) {
      found = true;
    }
    while (!found) {
      if (parentId) {
        const parentNode = this.treeList.instance.getNodeByKey(parentId);
        parentId = parentNode.data?.parentId;
        if (parentNode.data?.id === collapsedId) {
          found = true;
          break;
        }
      } else {
        break;
      }
    }
    return found;
  }

  setToolbarItems() {
    this.toolbarItems = [
      createToolbarItem({
        ...defaultDeleteToolbarItem,
        id: 'deleteListButton',
        disableItem$: this.assembliesFacade.selectedList$.pipe(map((val) => !Boolean(val))),
        tooltipText$: this.assembliesFacade.selectedList$.pipe(
          switchMap((list) =>
            list
              ? this.translocoService.selectTranslate('assembliesListsTree.deleteButtonTooltip', {}, this.translationScope)
              : this.translocoService.selectTranslate('assembliesListsTree.deleteButtonDisabledTooltip', {}, this.translationScope)
          )
        ),
        itemClicked: (action: MEPToolbarItem) => {
          this.deleteSelectedList(this.selectedList);
        },
      }),
      createToolbarItem({
        ...defaultEditToolbarItem,
        id: 'editListButton',
        disableItem$: this.assembliesFacade.selectedList$.pipe(map((val) => !Boolean(val))),
        tooltipText$: this.assembliesFacade.selectedList$.pipe(
          switchMap((list) =>
            list
              ? this.translocoService.selectTranslate('assembliesListsTree.editAssembliesListTooltip', {}, this.translationScope)
              : this.translocoService.selectTranslate('assembliesListsTree.selectAssembliesListToEditTooltip', {}, this.translationScope)
          )
        ),
        itemClicked: (action: MEPToolbarItem) => {
          this.editList();
        },
      }),
      createToolbarItem({
        ...defaultAddToolbarItem,
        id: 'addListButton',
        tooltipText$:  this.translocoService.selectTranslate('assembliesListsTree.addAssembliesList', {}, this.translationScope),
        itemClicked: (action: MEPToolbarItem) => {
          this.isManageListPopUpVisible = true;
        },
      }),
    ] as MEPToolbarItem[];
  }

  onRowExpanding(treeList) {
    //if (!this.lists.find((list) => list.id === treeList.key)) { TODO
      this.assembliesFacade.addExpandedListKey(this.categories, treeList.key);
    //}
  }

  onListAdded(newListData) {
    const newList: UiContentList = {
      id: null,
      parentId: newListData.topLevelList ? null : this.selectedList.id,
      description: newListData.listName,
      hasChildren: false,
      industry: this.categories.industry,
    };

    this.assembliesFacade.createList(this.categories, newList);
  }

  onDragChange(e) {
    if (!e.dropInsideItem && e.itemData.id === this.selectedAssemblyId) {
      e.cancel = true;
    }
  }

  onDragEnd(e) {
    this.draggedListId = (e.itemData as UiContentList).id;
  }

  onAdd(e) {
    const visibleRows = e.toComponent.getVisibleRows();
    const destinationList = visibleRows[e.toIndex]?.data as UiContentList;

    if (e.itemData.id === this.selectedAssemblyId) {
      if (!Boolean(destinationList) || destinationList.id === this.selectedList?.id) {
        e.cancel = true;
        return;
      }
      this.assembliesFacade.moveAssembly(e.itemData.id, destinationList.id);
    } else if (e.itemData.id === this.draggedListId) {
      let destinationListId: string;

      if (e.dropInsideItem) {
        destinationListId = destinationList?.id;
      } else {
        destinationListId = e.toIndex >= visibleRows.length ? this.rootValue : destinationList?.parentId;
      }

      if (
        !Boolean(destinationListId) ||
        //cancel drop when destination list is itself or its parent
        destinationListId === e.itemData.id ||
        destinationListId === e.itemData.parentId
      ) {
        e.cancel = true;
        return;
      }

      this.assembliesFacade.moveList(e.itemData.id, e.itemData.listName, destinationListId);
    } else {
      console.log('error on drop-onAdd: unknown dragged item type!');
    }
  }

  onListEdited(newListDescription: string) {
    this.assembliesFacade.renameList(this.selectedList, newListDescription);
  }

  editList() {
    this.isEditList = true;
    this.isManageListPopUpVisible = true;
  }

  deleteSelectedList(assemblyListToDelete: UiContentList) {
    const dialogOptions = createDialogOptions({
      message: this.translocoService.translate('assemblies.assembliesListsTree.permanentlyDeleteList'),
      primaryButtonText: this.translocoService.translate('assemblies.deleteConfirmButtonText'),
      secondaryButtonText: this.translocoService.translate('assemblies.deleteCancelButtonText'),
    });
    const deleteDialog = this.mepDialog.customDialog(dialogOptions);

    deleteDialog.afterClosed$.subscribe((dialogResult) => {
      if (dialogResult) {
        this.deleteSelectedListAction(assemblyListToDelete);
      }
    });
  }

  deleteSelectedListAction(assemblyListToDelete: UiContentList) {
    this.treeList.instance.deselectAll();
    this.assembliesFacade.deleteList(assemblyListToDelete.id);
  }

  onClosePopup() {
    this.isManageListPopUpVisible = false;
    this.isEditList = false;
  }

  ngOnDestroy() {
    this.unsubscribe$.next();
  }
}
