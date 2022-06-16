import { Component, EventEmitter, OnDestroy, OnInit, Output, ViewChild } from '@angular/core';
import { AssembliesFacade, AssembliesService } from '@hcworkspace/shared/assemblies/data-access';
import { AssemblyFolder } from '@hcworkspace/shared/assemblies/model';
import { ConfirmationDialog } from '@hcworkspace/shared/ui';
import { createToolbarItem, defaultAddToolbarItem, defaultDeleteToolbarItem, MEPToolbarItem } from '@hcworkspace/shared/user-interface/mep-toolbar';
import { ToastService } from '@hcworkspace/utils-common';
import { TranslocoService } from '@ngneat/transloco';
import { BehaviorSubject } from 'rxjs';
import { map } from 'rxjs/operators';
import { DxPopupComponent, DxTreeListComponent } from 'devextreme-angular';
import ArrayStore from 'devextreme/data/array_store';
import DataSource from 'devextreme/data/data_source';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';

export const ROOT_FOLDER = 'root';
@Component({
  selector: 'mep-folder-tree',
  templateUrl: './folder-tree.component.html',
  styleUrls: ['./folder-tree.component.scss'],
})
export class FolderTreeComponent implements OnInit, OnDestroy {

  @ViewChild(DxTreeListComponent) treeList: DxTreeListComponent;
  @ViewChild(DxPopupComponent, { static: true }) manageFolderPopUp: DxPopupComponent;

  @Output() selectedFolderChanged = new EventEmitter<AssemblyFolder>();

  unsubscribe$ = new Subject();
  assembliesFoldersDataSource;
  toolbarItems = [];
  isCreateFolderPopUpVisible: boolean;
  selectedFolder = new BehaviorSubject<AssemblyFolder>(undefined);
  newFolder: AssemblyFolder;

  isSpinnerVisible = false;

  constructor(private service: AssembliesService, private translocoService: TranslocoService, private assembliesFacade: AssembliesFacade, private confirmationDialog: ConfirmationDialog, private toastService: ToastService) {
    this.setToolbarItems();
  }

  ngOnInit() {
    this.assembliesFacade.loadFolders('');
    this.assembliesFacade.folders$.pipe(takeUntil(this.unsubscribe$)).subscribe((folders) => {
      this.assembliesFoldersDataSource = new DataSource({
        store: new ArrayStore({
          key: 'id',
          data: folders,
        })
      })
    })
  }

  isRowSelected(currentRowKey: string, tree: any) {
    return tree?.isRowSelected(currentRowKey);
  }

  onSelectionChanged(e) {
    const item = e.selectedRowsData || [];
    this.selectedFolder.next(item[0]);
    this.selectedFolderChanged.emit(this.selectedFolder.value);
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
        parentId = parentNode.data.parentId;
        if (parentNode.data.id === collapsedId) {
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
        disableItem$: this.selectedFolder.asObservable().pipe(
          map((val) => !val)
        ),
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
          this.isCreateFolderPopUpVisible = true;
        },
      }),
    ] as MEPToolbarItem[];
  }

  onRowExpanding(treeFolder) {
    this.assembliesFacade.loadFolders(treeFolder.key);
  }

  onFolderAdded(newFolderData) {
    let addToState;
    if (this.selectedFolder.value) {
      addToState = this.treeList.instance.isRowExpanded(this.selectedFolder.value.id);
    }
    newFolderData.topLevelFolder ?
      this.assembliesFacade.createFolder(newFolderData.folderName, '') :
      this.assembliesFacade.createFolder(newFolderData.folderName, this.selectedFolder.value.id, addToState);
  }

  deleteSelectedFolder(assemblyFolderToDetele: AssemblyFolder) {
    const deleteDialog = this.confirmationDialog.deleteConfirmation(this.translocoService.translate('assemblies.assembliesFoldersTree.permanentlyDeleteFolder'));

    deleteDialog.afterClosed$.subscribe((dialogResult) => {
      if (dialogResult) {
        this.deleteSelectedFolderAction(assemblyFolderToDetele);
      }
    });
  }

  deleteSelectedFolderAction(assemblyFolderToDetele: AssemblyFolder) {
    this.isSpinnerVisible = true;
    this.service.deleteAssembliesFolder(assemblyFolderToDetele.id).subscribe(
      () => {
        // TODO: delete folder from tree

        // const selectedRowKey = this.mepGrid.dxGrid.instance.getSelectedRowKeys()[0];
        // this.deleteRowFromGridDataSource(selectedRowKey);
        this.toastService.success(this.translocoService.translate('assemblies.assembliesFoldersTree.successDelete'));
        this.isSpinnerVisible = false;
      },
      () => {
        this.toastService.error(this.translocoService.translate('assemblies.assembliesFoldersTree.failureDelete'));
        this.isSpinnerVisible = false;
      }
    );
  }

  onClosePopup() {
    this.isCreateFolderPopUpVisible = false;
  }

  ngOnDestroy() {
    this.unsubscribe$.next();
  }

}
