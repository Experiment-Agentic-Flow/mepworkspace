import { Component, EventEmitter, OnDestroy, OnInit, Output, ViewChild } from '@angular/core';
import { AssembliesFacade } from '@hcworkspace/shared/assemblies/data-access';
import { AssemblyFolder } from '@hcworkspace/shared/assemblies/model';
import {
  createToolbarItem,
  defaultAddToolbarItem,
  MEPToolbarItem,
} from '@hcworkspace/shared/user-interface/mep-toolbar';
import { TranslocoService } from '@ngneat/transloco';
import { DxPopupComponent, DxTreeListComponent } from 'devextreme-angular';
import ArrayStore from 'devextreme/data/array_store';
import DataSource from 'devextreme/data/data_source';
import { Subject } from 'rxjs';
import { filter, takeUntil } from 'rxjs/operators';

export const ROOT_FOLDER = 'root';
@Component({
  selector: 'mep-folder-tree',
  templateUrl: './folder-tree.component.html',
  styleUrls: ['./folder-tree.component.scss'],
})
export class FolderTreeComponent implements OnInit, OnDestroy {
  @ViewChild(DxTreeListComponent) treeList: DxTreeListComponent;
  @ViewChild(DxPopupComponent, { static: true }) manageFolderPopUp: DxPopupComponent;

  @Output() selectedFolder = new EventEmitter<AssemblyFolder>();

  unsubscribe$ = new Subject();
  assembliesFoldersDataSource: DataSource;
  toolbarItems = [];
  isCreateFolderPopUpVisible: boolean;
  selectedFolderData: AssemblyFolder = null;
  isSpinnerActive = false;

  constructor(private translocoService: TranslocoService, private assembliesFacade: AssembliesFacade) {
    this.setToolbarItems();
  }

  ngOnInit() {
    this.isSpinnerActive = true;
    this.assembliesFacade.loadFolders('');
    this.assembliesFacade.folders$
      .pipe(
        filter((folders) => folders.length !== 0),
        takeUntil(this.unsubscribe$)
      )
      .subscribe((folders) => {
        this.assembliesFoldersDataSource = new DataSource({
          store: new ArrayStore({
            key: 'id',
            data: folders,
          }),
        });
        this.isSpinnerActive = false;
      });
  }

  isRowSelected(currentRowKey: string, tree: any) {
    return tree?.isRowSelected(currentRowKey);
  }

  onSelectionChanged(e) {
    const item = e.selectedRowsData || [];
    this.selectedFolderData = item[0];
    this.selectedFolder.emit(item[0]);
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
    if (this.selectedFolderData) {
      addToState = this.treeList.instance.isRowExpanded(this.selectedFolderData.id);
    }
    newFolderData.topLevelFolder
      ? this.assembliesFacade.createFolder(newFolderData.folderName, '')
      : this.assembliesFacade.createFolder(newFolderData.folderName, this.selectedFolderData.id, addToState);
  }

  onClosePopup() {
    this.isCreateFolderPopUpVisible = false;
  }

  ngOnDestroy() {
    this.unsubscribe$.next();
  }
}
