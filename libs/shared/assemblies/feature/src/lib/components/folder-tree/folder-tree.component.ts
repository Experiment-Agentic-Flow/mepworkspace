import { Component, EventEmitter, OnInit, Output, ViewChild } from '@angular/core';
import { AssembliesService } from '@hcworkspace/shared/assemblies/data-access';
import { AssemblyFolder } from '@hcworkspace/shared/assemblies/model';
import { DxTreeListComponent } from 'devextreme-angular';

export const ROOT_FOLDER = 'root';
@Component({
  selector: 'mep-folder-tree',
  templateUrl: './folder-tree.component.html',
  styleUrls: ['./folder-tree.component.scss'],
})
export class FolderTreeComponent implements OnInit {
  rootFolderPath = ROOT_FOLDER;
  @Output() selectedFolder = new EventEmitter<AssemblyFolder>();
  assembliesFoldersDataSource: any = {};
  @ViewChild(DxTreeListComponent) treeList: DxTreeListComponent;

  constructor(private service: AssembliesService) {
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
  }

  ngOnInit() {}

  isRowSelected(currentRowKey: string, tree: any) {
    return tree?.isRowSelected(currentRowKey);
  }

  onSelectionChanged(e) {
    const item = e.selectedRowsData || [];
    this.selectedFolder.emit(item[0]);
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
}
