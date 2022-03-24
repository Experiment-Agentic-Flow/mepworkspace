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

  constructor(service: AssembliesService) {
    this.assembliesFoldersDataSource = {
      key: "Id",
      load(loadOptions) {
        if (loadOptions.parentIds) {
          let parent = loadOptions.parentIds[loadOptions.parentIds.length - 1];

          if (parent == ROOT_FOLDER) {
            return service.getAssembliesForFolderByParentPath().toPromise();
          }
          return service.getAssembliesForFolderByParentId(parent).toPromise();
        }
      },
      onLoadError: (error) => {
        console.log(error.message);
      }
    };
  }

  ngOnInit() { }

  onSelectionChanged(e) {
    const item = e.selectedRowsData || [];
    this.selectedFolder.emit(item[0]);
   }
}
