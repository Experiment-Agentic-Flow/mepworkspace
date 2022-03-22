import { Component, OnInit } from '@angular/core';
import { AssembliesService, AssemblyFolder } from '../../services/assemblies.service';

@Component({
  selector: 'mep-folder-tree',
  templateUrl: './folder-tree.component.html',
  styleUrls: ['./folder-tree.component.scss'],
})
export class FolderTreeComponent implements OnInit {
  assembliesFoldersDataSource: AssemblyFolder[];

  constructor(service: AssembliesService) {
    this.assembliesFoldersDataSource = service.getAssembliesFolders();
  }

  ngOnInit() {}
}
