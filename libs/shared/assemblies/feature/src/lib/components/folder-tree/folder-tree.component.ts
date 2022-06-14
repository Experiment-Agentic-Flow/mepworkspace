import { Component, EventEmitter, OnInit, Output, ViewChild } from '@angular/core';
import { AssembliesService } from '@hcworkspace/shared/assemblies/data-access';
import { AssemblyFolder } from '@hcworkspace/shared/assemblies/model';
import { ConfirmationDialog } from '@hcworkspace/shared/ui';
import { createToolbarItem, defaultAddToolbarItem, defaultDeleteToolbarItem, MEPToolbarItem } from '@hcworkspace/shared/user-interface/mep-toolbar';
import { ToastService } from '@hcworkspace/utils-common';
import { TranslocoService } from '@ngneat/transloco';
import { DxTreeListComponent } from 'devextreme-angular';
import { BehaviorSubject } from 'rxjs';
import { map } from 'rxjs/operators';


export const ROOT_FOLDER = 'root';
@Component({
  selector: 'mep-folder-tree',
  templateUrl: './folder-tree.component.html',
  styleUrls: ['./folder-tree.component.scss'],
})
export class FolderTreeComponent implements OnInit {
  rootFolderPath = ROOT_FOLDER;
  @Output() selectedFolderChanged = new EventEmitter<AssemblyFolder>();
  assembliesFoldersDataSource: any = {};
  @ViewChild(DxTreeListComponent) treeList: DxTreeListComponent;
  toolbarItems = [];
  selectedFolder = new BehaviorSubject<AssemblyFolder>(undefined);

  isSpinnerVisible = false;

  constructor(private service: AssembliesService, private translocoService: TranslocoService, private confirmationDialog: ConfirmationDialog, private toastService: ToastService) {
    this.assembliesFoldersDataSource = {
      key: 'id',
      load(loadOptions) {
        if (loadOptions?.parentIds) {
          let parentKey = loadOptions.parentIds[loadOptions.parentIds.length - 1];

          if (parentKey == ROOT_FOLDER) {
            return service.getAssembliesForFolderByParentPath().toPromise();
          }
          return service.getAssembliesForFolderByParentId(parentKey).toPromise();
        }
      },
    };
    this.setToolbarItems();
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
          // this.isCreateFolderPopUpVisible = true;
        },
      })
    ] as MEPToolbarItem[];
  }

  // eslint-disable-next-line @angular-eslint/no-empty-lifecycle-method
  ngOnInit() { }

  isRowSelected(currentRowKey: string, tree: any) {
    return tree?.isRowSelected(currentRowKey);
  }

  onSelectionChanged(e) {
    const item = e.selectedRowsData || [];
    this.selectedFolder.next(item[0]);
    this.selectedFolderChanged.emit(this.selectedFolder.value);
  }

  onRowCollapsed(e) {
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
}
