import { Component, Input, OnInit } from '@angular/core';
import { FittingTreeView } from '../../../models/fitting-tree-view-vm';

@Component({
  selector: 'hcworkspace-fitting-tree-view',
  templateUrl: './fitting-tree-view.component.html',
  styleUrls: ['./fitting-tree-view.component.scss'],
})
export class FittingTreeViewComponent implements OnInit {
  items: FittingTreeView[] = [];

  constructor() {}
  ngOnInit(): void {

    // Mock Data
    for (let index = 0; index < 20; index++) {
      let prefix = index < 5 ? 'parent-' : 'child-';
      let item = new FittingTreeView();
      item.id = index.toString();
      item.name = prefix + index;
      item.expanded = true;
      item.parentId = index < 5 ? null : this.randomParentId();
      this.items.push(item);
    }
     }

  randomParentId(): string {
    return Math.floor(Math.random() * 5).toString();
  }

  selectItem(e: any) {
    console.log(e);
    
  }

  onItemSelectionChanged(e: any) {
    console.log(e); 
  }
}
