import { Component, EventEmitter, OnInit, Output } from '@angular/core';
import { Assemblie } from '@hcworkspace/ctui/assemblies/model';
import { AssembliesService, AssemblyFolder } from '../../services/assemblies.service';

@Component({
  selector: 'mep-folder-tree',
  templateUrl: './folder-tree.component.html',
  styleUrls: ['./folder-tree.component.scss'],
})
export class FolderTreeComponent implements OnInit {
  assembliesFoldersDataSource: AssemblyFolder[];
  @Output() selectedFolder = new EventEmitter<Assemblie>();

  constructor(service: AssembliesService) {
    this.assembliesFoldersDataSource = service.getAssembliesFolders();
  }

  ngOnInit() {}

  onSelectionChanged(e) {
    const item = e.selectedRowsData || [];
    this.selectedFolder.next(item);

   }
}
