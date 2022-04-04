import { Component, EventEmitter, OnInit, Output } from '@angular/core';
import { AssembliesService } from '@hcworkspace/ctui/assemblies/data-access';
import { AssemblyFolder } from '@hcworkspace/ctui/assemblies/model';

export const ROOT_FOLDER = "root";
@Component({
  selector: 'mep-folder-tree',
  templateUrl: './folder-tree.component.html',
  styleUrls: ['./folder-tree.component.scss'],
})
export class FolderTreeComponent implements OnInit {
  rootFolderPath = ROOT_FOLDER;
  @Output() selectedFolder = new EventEmitter<AssemblyFolder>();
  assembliesFoldersDataSource: any = {};

  constructor(private service: AssembliesService) {
    this.assembliesFoldersDataSource = {
      key: "id",
      load(loadOptions) {
        if (loadOptions?.parentIds) {
          let parentKey = loadOptions.parentIds[loadOptions.parentIds.length - 1];

          if (parentKey == ROOT_FOLDER) {
            return service.getAssembliesForFolderByParentPath().toPromise();
          }
          return service.getAssembliesForFolderByParentId(parentKey).toPromise();
        }
      }
    };
  }

  ngOnInit() { }

  isSelected(rowIndex: number, tree: any) {
    if (!tree) {
      return false;
    }
    const selectedRowKeys = tree.getSelectedRowKeys();
    if (selectedRowKeys?.length > 0) {
      const selectedRowIndex = tree.getRowIndexByKey(selectedRowKeys[0]);
      return selectedRowIndex == rowIndex;
    }

    return false;
  }

  onSelectionChanged(e) {
    const item = e.selectedRowsData?.length > 0 ? e.selectedRowsData[0] : null;
    this.selectedFolder.emit(item);
  }
}
