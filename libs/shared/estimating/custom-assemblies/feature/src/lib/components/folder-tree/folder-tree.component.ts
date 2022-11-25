import { AfterViewInit, Component, Input, OnDestroy, OnInit, TemplateRef, ViewChild } from '@angular/core';
import { DiscriminatorIndustry } from '@hcworkspace/shared/application-settings/model';
import { AssembliesFacade } from '@hcworkspace/shared/estimating/custom-assemblies/data-access';
import { AssemblyFolder } from '@hcworkspace/shared/estimating/custom-assemblies/model';
import { ConfirmationDialog } from '@hcworkspace/shared/legacy/ui';
import {
  createToolbarItem,
  defaultAddToolbarItem,
  defaultCustomHtmlToolbarItem,
  defaultDeleteToolbarItem,
  defaultEditToolbarItem,
  MEPToolbarItem,
} from '@hcworkspace/shared/user-interface/mep-toolbar';
import { TranslocoService } from '@ngneat/transloco';
import { DxPopupComponent, DxTreeListComponent } from 'devextreme-angular';
import { DxoAppointmentDraggingComponent } from 'devextreme-angular/ui/nested';
import ArrayStore from 'devextreme/data/array_store';
import DataSource from 'devextreme/data/data_source';
import { BehaviorSubject, Subject } from 'rxjs';
import { filter, map, takeUntil } from 'rxjs/operators';

export const ROOT_FOLDER = 'root';
@Component({
  selector: 'mep-folder-tree',
  templateUrl: './folder-tree.component.html',
  styleUrls: ['./folder-tree.component.scss'],
})
export class FolderTreeComponent implements OnInit, AfterViewInit, OnDestroy {
  @ViewChild('treeList', { static: false }) treeList: DxTreeListComponent;
  @ViewChild(DxPopupComponent, { static: false }) manageFolderPopUp: DxPopupComponent;
  @ViewChild('searchPanel', { static: true }) searchPanel: TemplateRef<any>;
  @ViewChild('drag', { static: true }) drag: DxoAppointmentDraggingComponent;
  @Input() dragAndDropGroup = 'none';

  unsubscribe$ = new Subject<void>();
  assembliesFoldersDataSource: DataSource;
  toolbarItems = [];
  isManageFolderPopUpVisible = false;
  //ToDo: only the id of the selected folder is needed. So keep only <c>selectedFolderId</c> amake necessary changes
  selectedFolder = new BehaviorSubject<AssemblyFolder>(undefined);
  isSpinnerVisible = false;
  noDataText = '';
  folderIdsToExpand: string[] = [];
  selectedFolderId: string;
  isEditFolder = false;
  rootValue = '';
  selectedAssemblyId: string;

  constructor(
    private translocoService: TranslocoService,
    private assembliesFacade: AssembliesFacade,
    private confirmationDialog: ConfirmationDialog
  ) {
    this.onAdd = this.onAdd.bind(this);
    this.onDragStart = this.onDragStart.bind(this);
    this.onDragChange = this.onDragChange.bind(this);
  }

  ngOnInit() {
    this.isSpinnerVisible = true;
    this.noDataText = this.translocoService.translate('assemblies.assembliesFoldersTree.noData');

    this.assembliesFacade.folders$.pipe(takeUntil(this.unsubscribe$)).subscribe((folders) => {
      if (!this.rootValue) {
        this.rootValue =
          folders.find(
            (item) =>
              item.folderName.toLowerCase() === DiscriminatorIndustry.Electrical.toLowerCase() &&
              !Boolean(item.parentId)
          )?.id || '';
        this.assembliesFacade.loadFolders(this.rootValue);
      }

      this.assembliesFoldersDataSource = new DataSource({
        store: new ArrayStore({
          key: 'id',
          data: folders.filter((item) => Boolean(item.parentId)),
        }),
      });
    });

    this.setToolbarItems();

    this.assembliesFacade.selectedFolder$
      .pipe(
        takeUntil(this.unsubscribe$),
        filter((selectedFolder) => Boolean(selectedFolder))
      )
      .subscribe((selectedFolder) => {
        this.selectedFolderId = selectedFolder.id;
      });
    this.assembliesFacade.selectedAssembly$
      .pipe(
        takeUntil(this.unsubscribe$),
        filter((selectedAssembly) => Boolean(selectedAssembly))
      )
      .subscribe((selectedAssembly) => (this.selectedAssemblyId = selectedAssembly.id));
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
      onDragStart: this.onDragStart,
      onDragChange: this.onDragChange,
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
    if (selectedRowData.length === 1) {
      this.selectedFolder.next(selectedRowData[0]);
      this.assembliesFacade.selectedFolderChanged(this.selectedFolder.value);
      //this is needed when the page is reached from a redirect, from assembly-builder with "Close" for ex.
      //because the selected folder might be outside the view (somwhere down in the list)
      e.component.navigateToRow(e.selectedRowKeys[0]);
    }
  }

  onRowCollapsed(e) {
    this.assembliesFacade.unloadFolders(e.key);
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
        disableItem$: this.selectedFolder.asObservable().pipe(map((val) => !val)),
        tooltipText$: this.selectedFolder
          .asObservable()
          .pipe(
            map((folder) =>
              folder
                ? this.translocoService.translate('assemblies.assembliesFoldersTree.deleteButtonTooltip')
                : this.translocoService.translate('assemblies.assembliesFoldersTree.deleteButtonDisabledTooltip')
            )
          ),
        itemClicked: (action: MEPToolbarItem) => {
          this.deleteSelectedFolder(this.selectedFolder.value);
        },
      }),
      createToolbarItem({
        ...defaultAddToolbarItem,
        tooltipText: this.translocoService.translate('assemblies.assembliesFoldersTree.addAssembliesFolder'),
        itemClicked: (action: MEPToolbarItem) => {
          this.isManageFolderPopUpVisible = true;
        },
      }),
      createToolbarItem({
        ...defaultEditToolbarItem,
        disableItem$: this.selectedFolder.asObservable().pipe(map((val) => !val)),
        tooltipText$: this.selectedFolder
          .asObservable()
          .pipe(
            map((folder) =>
              folder
                ? this.translocoService.translate('assemblies.assembliesFoldersTree.editAssembliesFolderTooltip')
                : this.translocoService.translate(
                    'assemblies.assembliesFoldersTree.selectAssembliesFolderToEditTooltip'
                  )
            )
          ),
        itemClicked: (action: MEPToolbarItem) => {
          this.editFolder();
        },
      }),
      {
        ...defaultCustomHtmlToolbarItem,
        id: 'searchPanel-toolbar-item',
        location: 'before',
        htmlTemplateRef: this.searchPanel,
      },
    ] as MEPToolbarItem[];
  }

  onRowExpanding(treeFolder) {
    this.assembliesFacade.loadFolders(treeFolder.key);
  }

  onFolderAdded(newFolderData) {
    let addToState: boolean;
    if (this.selectedFolder.value) {
      addToState = this.treeList.instance.isRowExpanded(this.selectedFolder.value.id);
    }
    newFolderData.topLevelFolder
      ? this.assembliesFacade.createFolder(newFolderData.folderName, this.rootValue)
      : this.assembliesFacade.createFolder(newFolderData.folderName, this.selectedFolder.value.id, addToState);
  }

  onDragChange(e) {
    if (!e.dropInsideItem && e.itemData.id === this.selectedAssemblyId) {
      e.cancel = true;
    }
  }

  onDragStart(e) {
    if ((e.itemData as AssemblyFolder).id !== this.selectedFolderId) {
      this.assembliesFacade.selectedFolderChanged(e.itemData);
    }
  }

  onAdd(e) {
    const destinationComponent = e.toComponent;

    const destinationFolder = destinationComponent.getNodeByKey(destinationComponent.getKeyByRowIndex(e.toIndex))
      ?.data as AssemblyFolder;

    if (e.itemData.id === this.selectedAssemblyId) {
      if (!Boolean(destinationFolder) || destinationFolder.id === this.selectedFolderId) {
        e.cancel = true;
        return;
      }
      this.assembliesFacade.moveAssembly(e.itemData.id, destinationFolder.id);
    }

    if (e.itemData.id === this.selectedFolderId) {
      if (
        (Boolean(destinationFolder) && destinationFolder.id === e.itemData.id) ||
        (Boolean(destinationFolder) && destinationFolder.id === e.itemData.parentId && e.toIndex !== 0) ||
        (Boolean(destinationFolder) && destinationFolder.id === e.itemData.parentId && e.toIndex === 0 && e.dropInsideItem)
      ) {
        e.cancel = true;
        return;
      }
      if (!e.dropInsideItem) {
        if ((e.toIndex >= this.treeList.instance.getVisibleRows().length) || (destinationFolder.id === e.itemData.parentId && e.toIndex === 0)) {
          this.assembliesFacade.moveFolder(e.itemData.id, e.itemData.folderName, this.rootValue);
          return;
        }
        if (destinationFolder.parentId === this.rootValue) {
          this.assembliesFacade.moveFolder(e.itemData.id, e.itemData.folderName, this.rootValue);
          return;
        } else {
          this.assembliesFacade.moveFolder(e.itemData.id, e.itemData.folderName, destinationFolder.parentId);
          return;
        }
      }
      this.assembliesFacade.moveFolder(e.itemData.id, e.itemData.folderName, destinationFolder.id);
      this.treeList.instance.expandRow(destinationFolder.id);
    }
  }

  onFolderEdited(newFolderName) {
    this.assembliesFacade.editFolder(this.selectedFolder.value, newFolderName);
  }

  editFolder() {
    this.isEditFolder = true;
    this.isManageFolderPopUpVisible = true;
  }

  deleteSelectedFolder(assemblyFolderToDelete: AssemblyFolder) {
    const deleteDialog = this.confirmationDialog.deleteConfirmation(
      this.translocoService.translate('assemblies.assembliesFoldersTree.permanentlyDeleteFolder')
    );

    deleteDialog.afterClosed$.subscribe((dialogResult) => {
      if (dialogResult) {
        this.deleteSelectedFolderAction(assemblyFolderToDelete);
      }
    });
  }

  deleteSelectedFolderAction(assemblyFolderToDelete: AssemblyFolder) {
    this.treeList.instance.deselectAll();
    this.selectedFolder.next(null);
    this.assembliesFacade.deleteFolder(assemblyFolderToDelete.id);
  }

  onClosePopup() {
    this.isManageFolderPopUpVisible = false;
    this.isEditFolder = false;
  }

  ngOnDestroy() {
    this.unsubscribe$.next();
  }
}
