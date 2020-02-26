import { Component, OnInit, OnDestroy } from '@angular/core';

@Component({
  selector: 'mep-item-manager',
  templateUrl: './item-manager.component.html',
  styleUrls: ['./item-manager.component.scss']
})
export class ItemManagerComponent implements OnInit {

  alive = true;

  folders: object[];
  itemLists: object[];


  constructor() {

  }

  ngOnInit() {
    this.folders = [];
    this.folders[0] = {name: "Pipe & Tubing"};
    this.folders[1] = {name: "Fittings"};
    this.folders[2] = {name: "Valves"};
    this.folders[3] = {name: "Nipples"};
    this.folders[4] = {name: "Flanges"};
    this.folders[5] = {name: "Hangers"};
    this.folders[6] = {name: "Consumables"};

    this.itemLists = [];
    this.itemLists[0] = {name: "Wyes"};
    this.itemLists[1] = {name: "1/8 Bends"};
    this.itemLists[2] = {name: "1/4 Bends"};
    this.itemLists[3] = {name: "Combinations"};
    this.itemLists[4] = {name: "Other Parts"};
  }

  ngOnDestroy() {
    this.alive = false;
  }

}
