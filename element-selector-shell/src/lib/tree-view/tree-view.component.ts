import { Component, OnInit } from '@angular/core';
import { Manufacturer } from '@contentselectorworkspacenew/shared/data-access-msds';

@Component({
  selector: 'contentselectorworkspacenew-tree-view',
  templateUrl: './tree-view.component.html',
  styleUrls: ['./tree-view.component.scss']
})
export class TreeViewComponent implements OnInit {
  manufacturers: Array<Manufacturer> = [];
  constructor() {}

  ngOnInit() {
    this.manufacturers = [];
  }

  selectItem(event) {}
}
