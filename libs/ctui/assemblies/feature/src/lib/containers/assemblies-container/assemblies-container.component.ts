import { Component, OnInit } from '@angular/core';
import { Assemblie } from '@hcworkspace/ctui/assemblies/model';

@Component({
  selector: 'mep-assemblies-container',
  templateUrl: './assemblies-container.component.html',
  styleUrls: ['./assemblies-container.component.scss']
})
export class AssembliesContainerComponent implements OnInit {

  selectedFolderItem :Assemblie;

  constructor() { }

  ngOnInit() {
  }

  selectedFolder(item: any) {
     this.selectedFolderItem = item;
  }

}
