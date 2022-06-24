import { Component, OnInit } from '@angular/core';
import { AssemblyFolder } from '@hcworkspace/shared/assemblies/model';


@Component({
  selector: 'mep-assemblies',
  templateUrl: './assemblies.component.html',
  styleUrls: ['./assemblies.component.scss']
})
export class AssembliesComponent implements OnInit {

  selectedFolderItem :AssemblyFolder;

  constructor() { }

  ngOnInit() {
  }

  selectedFolderChanged(item: AssemblyFolder) {
     this.selectedFolderItem = item;
  }

}
