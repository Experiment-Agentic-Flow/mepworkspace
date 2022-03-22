import { Component, OnInit } from '@angular/core';
import { AssembliesService, AssemblyFolder } from '../../services/assemblies.service';

@Component({
  selector: 'mep-folder-tree',
  templateUrl: './folder-tree.component.html',
  styleUrls: ['./folder-tree.component.scss'],
})
export class FolderTreeComponent implements OnInit {
  assembliesFoldersDataSource: any = {};

  constructor(service: AssembliesService) {
    this.assembliesFoldersDataSource = {
      key: "Id",
      load(loadOptions) {
        if (loadOptions.parentIds) {
          return service.getAssembliesForFolder(loadOptions.parentIds[0]);
        }
      },
      byKey: function (key) {
        return service.getAssembliesForFolder(key);
      },
      onLoadError: (error) => {
        console.log(error.message);
      }
    };
  }

  ngOnInit() { }
}
