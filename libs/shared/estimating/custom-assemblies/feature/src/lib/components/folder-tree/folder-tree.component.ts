import { AfterViewInit, Component, Inject, Input, OnDestroy, OnInit, TemplateRef, ViewChild } from '@angular/core';
import { AssembliesFacade } from '@hcworkspace/shared/estimating/custom-assemblies/data-access';
import { AssemblyFolder, FolderStatusMode } from '@hcworkspace/shared/estimating/custom-assemblies/model';
import { createDialogOptions, MepDialogService } from '@hcworkspace/shared/user-interface/mep-dialog';
import {
  createToolbarItem,
  defaultAddToolbarItem,
  defaultDeleteToolbarItem,
  defaultEditToolbarItem,
  MEPToolbarItem,
  SharedUserInterfaceMepToolbarModule,
} from '@hcworkspace/shared/user-interface/mep-toolbar';
import { ProviderScope, TRANSLOCO_SCOPE, TranslocoModule, TranslocoService } from '@ngneat/transloco';
import { DxPopupComponent, DxTemplateModule, DxTreeListComponent, DxTreeListModule } from 'devextreme-angular';
import { DxoAppointmentDraggingComponent } from 'devextreme-angular/ui/nested';
import ArrayStore from 'devextreme/data/array_store';
import DataSource from 'devextreme/data/data_source';
import { combineLatest, Subject } from 'rxjs';
import { filter, map, switchMap, take, takeUntil } from 'rxjs/operators';
import { ManageFolderComponent } from '../manage-folder/manage-folder.component';
import { SharedUserInterfaceMepSpinnerModule } from '@hcworkspace/shared/user-interface/mep-spinner';
import { CommonModule } from '@angular/common';
import { featureScopeFactory, featureScopeName } from '../../transloco.scope';

export const ROOT_FOLDER = 'root';
@Component({
  standalone: true,
  imports: [
    TranslocoModule,
    CommonModule,
    DxTreeListModule,
    ManageFolderComponent,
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
  selector: 'mep-folder-tree',
  templateUrl: './folder-tree.component.html',
  styleUrls: ['./folder-tree.component.scss'],

})
export class FolderTreeComponent implements OnInit, AfterViewInit, OnDestroy {
  @ViewChild('treeList', { static: true }) treeList: DxTreeListComponent;
  @ViewChild(DxPopupComponent, { static: true }) manageFolderPopUp: DxPopupComponent;
  @ViewChild('searchPanel', { static: true }) searchPanel: TemplateRef<any>;
  @ViewChild('drag', { static: true }) drag: DxoAppointmentDraggingComponent;
  @Input() dragAndDropGroup = 'none';

  unsubscribe$ = new Subject<void>();
  assembliesFoldersDataSource: DataSource;
  toolbarItems = [];
  isManageFolderPopUpVisible = false;
  isSpinnerVisible = false;
  noDataText = '';
  folderIdsToExpand: string[] = [];
  selectedFolder: AssemblyFolder;
  isEditFolder = false;
  rootValue = '';
  selectedAssemblyId: string;
  private draggedFolderId: string;
  folders: AssemblyFolder[];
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
    this.translocoService.selectTranslate('assembliesFoldersTree.noData', {}, this.translationScope).pipe(take(1))
    .subscribe((payload) => {
      this.noDataText = payload;
    });

    combineLatest([this.assembliesFacade.selectedRootFolderId$, this.assembliesFacade.folders$])
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe(([rootFolderId, folders]) => {
        this.rootValue = rootFolderId;
        if (!folders.find((folder) => folder.parentId === this.rootValue)) {
          this.assembliesFacade.loadFolders(this.rootValue);
        }
        this.folders = folders;
        this.assembliesFoldersDataSource = new DataSource({
          store: new ArrayStore({
            key: 'id',
            data: folders.filter((item) => Boolean(item.parentId)),
          }),
        });
      });

    this.setToolbarItems();

    this.assembliesFacade.selectedFolder$.pipe(takeUntil(this.unsubscribe$)).subscribe((selectedFolder) => {
      this.selectedFolder = selectedFolder;
    });
    this.assembliesFacade.selectedAssembly$
      .pipe(
        takeUntil(this.unsubscribe$),
        filter((selectedAssembly) => Boolean(selectedAssembly))
      )
      .subscribe((selectedAssembly) => (this.selectedAssemblyId = selectedAssembly.id));

    this.assembliesFacade.expandedFoldersKeys$.pipe(takeUntil(this.unsubscribe$)).subscribe((expandedFoldersKeys) => {
      this.folderIdsToExpand = expandedFoldersKeys;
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
    if (selectedRowData.length === 1 && selectedRowData[0].id !== this.selectedFolder?.id) {
      this.assembliesFacade.selectedFolderChanged(selectedRowData[0], this.rootValue);
      //this is needed when the page is reached from a redirect, from assembly-builder with "Close" for ex.
      //because the selected folder might be outside the view (somewhere down in the list)
      e.component.navigateToRow(e.selectedRowKeys[0]);
    }
  }

  onRowCollapsed(e) {
    this.assembliesFacade.removeExpandedFolderKey(e.key);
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
        id: 'deleteFolderButton',
        disableItem$: this.assembliesFacade.selectedFolder$.pipe(map((val) => !Boolean(val))),
        tooltipText$: this.assembliesFacade.selectedFolder$.pipe(
          switchMap((folder) =>
            folder
              ? this.translocoService.selectTranslate('assembliesFoldersTree.deleteButtonTooltip', {}, this.translationScope)
              : this.translocoService.selectTranslate('assembliesFoldersTree.deleteButtonDisabledTooltip', {}, this.translationScope)
          )
        ),
        itemClicked: (action: MEPToolbarItem) => {
          this.deleteSelectedFolder(this.selectedFolder);
        },
      }),
      createToolbarItem({
        ...defaultEditToolbarItem,
        id: 'editFolderButton',
        disableItem$: this.assembliesFacade.selectedFolder$.pipe(map((val) => !Boolean(val))),
        tooltipText$: this.assembliesFacade.selectedFolder$.pipe(
          switchMap((folder) =>
            folder
              ? this.translocoService.selectTranslate('assembliesFoldersTree.editAssembliesFolderTooltip', {}, this.translationScope)
              : this.translocoService.selectTranslate('assembliesFoldersTree.selectAssembliesFolderToEditTooltip', {}, this.translationScope)
          )
        ),
        itemClicked: (action: MEPToolbarItem) => {
          this.editFolder();
        },
      }),
      createToolbarItem({
        ...defaultAddToolbarItem,
        id: 'addFolderButton',
        tooltipText$:  this.translocoService.selectTranslate('assembliesFoldersTree.addAssembliesFolder', {}, this.translationScope),
        itemClicked: (action: MEPToolbarItem) => {
          this.isManageFolderPopUpVisible = true;
        },
      }),
    ] as MEPToolbarItem[];
  }

  onRowExpanding(treeFolder) {
    if (!this.folders.find((folder) => folder.id === treeFolder.key && !folder.parentId)) {
      this.assembliesFacade.addExpandedFolderKey(treeFolder.key);
    }
  }

  onFolderAdded(newFolderData) {
    if (newFolderData.topLevelFolder) {
      this.assembliesFacade.createFolder(newFolderData.folderName, this.rootValue);
    } else {
      this.assembliesFacade.createFolder(newFolderData.folderName, this.selectedFolder.id);
    }
  }

  onDragChange(e) {
    if (!e.dropInsideItem && e.itemData.id === this.selectedAssemblyId) {
      e.cancel = true;
    }
  }

  onDragEnd(e) {
    this.draggedFolderId = (e.itemData as AssemblyFolder).id;
  }

  onAdd(e) {
    const visibleRows = e.toComponent.getVisibleRows();
    const destinationFolder = visibleRows[e.toIndex]?.data as AssemblyFolder;

    if (e.itemData.id === this.selectedAssemblyId) {
      if (!Boolean(destinationFolder) || destinationFolder.id === this.selectedFolder?.id) {
        e.cancel = true;
        return;
      }
      this.assembliesFacade.moveAssembly(e.itemData.id, destinationFolder.id);
    } else if (e.itemData.id === this.draggedFolderId) {
      let destinationFolderId: string;

      if (e.dropInsideItem) {
        destinationFolderId = destinationFolder?.id;
      } else {
        destinationFolderId = e.toIndex >= visibleRows.length ? this.rootValue : destinationFolder?.parentId;
      }

      if (
        !Boolean(destinationFolderId) ||
        //cancel drop when destination folder is itself or its parent
        destinationFolderId === e.itemData.id ||
        destinationFolderId === e.itemData.parentId
      ) {
        e.cancel = true;
        return;
      }

      this.assembliesFacade.moveFolder(e.itemData.id, e.itemData.folderName, destinationFolderId);
    } else {
      console.log('error on drop-onAdd: unknown dragged item type!');
    }
  }

  onFolderEdited(newFolderName) {
    this.assembliesFacade.editFolder(this.selectedFolder, newFolderName);
  }

  editFolder() {
    this.isEditFolder = true;
    this.isManageFolderPopUpVisible = true;
  }

  deleteSelectedFolder(assemblyFolderToDelete: AssemblyFolder) {
    const dialogOptions = createDialogOptions({
      message: this.translocoService.translate('assemblies.assembliesFoldersTree.permanentlyDeleteFolder'),
      primaryButtonText: this.translocoService.translate('assemblies.deleteConfirmButtonText'),
      secondaryButtonText: this.translocoService.translate('assemblies.deleteCancelButtonText'),
    });
    const deleteDialog = this.mepDialog.customDialog(dialogOptions);

    deleteDialog.afterClosed$.subscribe((dialogResult) => {
      if (dialogResult) {
        this.deleteSelectedFolderAction(assemblyFolderToDelete);
      }
    });
  }

  deleteSelectedFolderAction(assemblyFolderToDelete: AssemblyFolder) {
    this.treeList.instance.deselectAll();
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
