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
      key: "Id",
      load(loadOptions) {
        if (loadOptions.parentIds) {
          return this.loadTreeDataSource(loadOptions.parentIds);
        }
      }
    };
  }

  ngOnInit() { }

  loadTreeDataSource(parentKeys: string[]) {
    let parentKey = parentKeys[parentKeys.length - 1];

    if (parentKey == ROOT_FOLDER) {
      return this.service.getAssembliesForFolderByParentPath().toPromise();
    }
    return this.service.getAssembliesForFolderByParentId(parentKey).toPromise();
  }

  onSelectionChanged(e) {
    const item = e.selectedRowsData || [];
    this.selectedFolder.emit(item[0]);
  }
}
