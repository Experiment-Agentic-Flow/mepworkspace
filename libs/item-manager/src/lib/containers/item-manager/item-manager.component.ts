import { Component, OnInit, OnDestroy } from '@angular/core';
import { ItemManagerViewModel } from '../../models/item-manager.model';

@Component({
  selector: 'mep-item-manager',
  templateUrl: './item-manager.component.html',
  styleUrls: ['./item-manager.component.scss']
})
export class ItemManagerComponent implements OnInit {

  alive = true;

  folders: ItemManagerViewModel[];
  itemLists: ItemManagerViewModel[];


  constructor() {

  }

  ngOnInit() {
    //Test data to be replaced once the API in hooked up
    this.folders = [];
    this.folders[0] = {name: "Pipe & Tubing", id: "", parentId: ""};
    this.folders[1] = {name: "Fittings", id: "", parentId: ""};
    this.folders[2] = {name: "Valves", id: "", parentId: ""};
    this.folders[3] = {name: "Nipples", id: "", parentId: ""};
    this.folders[4] = {name: "Flanges", id: "", parentId: ""};
    this.folders[5] = {name: "Hangers", id: "", parentId: ""};
    this.folders[6] = {name: "Consumables", id: "", parentId: ""};

    this.itemLists = [];
    this.itemLists[0] = {name: "Wyes", id: "", parentId: ""};
    this.itemLists[1] = {name: "1/8 Bends", id: "", parentId: ""};
    this.itemLists[2] = {name: "1/4 Bends", id: "", parentId: ""};
    this.itemLists[3] = {name: "Combinations", id: "", parentId: ""};
    this.itemLists[4] = {name: "Other Parts", id: "", parentId: ""};

    if(this.itemLists)
      this.itemLists.sort((a,b) => (a.name > b.name) ? 1 : -1);

    if(this.folders)
      this.folders.sort((a,b) => (a.name > b.name) ? 1 : -1);
  }

  ngOnDestroy() {
    this.alive = false;
  }

}
