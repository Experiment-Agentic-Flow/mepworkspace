import { AfterViewInit, Component, OnInit, ViewChild } from '@angular/core';
import { DxTreeViewComponent } from 'devextreme-angular';

@Component({
  selector: 'mep-tree-view',
  templateUrl: './tree-view.component.html',
  styleUrl: './tree-view.component.scss',
})
export class TreeViewComponent implements OnInit, AfterViewInit {
  @ViewChild(DxTreeViewComponent, { static: false }) treeView: DxTreeViewComponent;
  nodes = [
    {
      id: 1,
      name: 'parent',
      parentId: 0,
      type: 'file',
      expanded: true,
    },
    {
      id: 2,
      name: 'child',
      parentId: 1,
      type: 'file',
      expanded: true,
    },
  ];

  ngOnInit(): void {}

  ngAfterViewInit() {
    // Collapse all nodes after view initialization
    this.treeView.instance.collapseAll();
  }

  //use when filters and search will be implemented
  private unselectAll() {
    if (!this.treeView) {
      return;
    }
    this.treeView.instance.unselectAll();
  }

  onItemClick(e) {
    if (!e.node.expanded) e.component.expandItem(e.itemData)
  }
}
