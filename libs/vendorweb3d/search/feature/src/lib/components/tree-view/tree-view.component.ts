import { AfterViewInit, Component, OnInit, ViewChild } from '@angular/core';
import { DxTreeViewComponent } from 'devextreme-angular';
import { Vendorweb3dSearchFacade } from '@hcworkspace/vendorweb3d/search/data-access';
import { map, Observable } from 'rxjs';
import { TreeNode } from 'libs/vendorweb3d/search/model/src/lib/models/tree.model';
import localforage from 'localforage';
import { SearchService } from '../../services/search.service';
import DataSource from 'devextreme/data/data_source';

@Component({
  selector: 'mep-tree-view',
  templateUrl: './tree-view.component.html',
  styleUrl: './tree-view.component.scss',
})
export class TreeViewComponent implements OnInit, AfterViewInit {
  dataSource: DataSource;
  @ViewChild(DxTreeViewComponent, { static: false }) treeView: DxTreeViewComponent;
  nodes$: Observable<any>;

  constructor(private searchFacade: Vendorweb3dSearchFacade, private searchService:SearchService ) {}

  ngOnInit(): void {
    this.searchFacade.loadTreeData();  // Load all root nodes from the API on init
    this.nodes$ = this.searchFacade.treeData$.pipe(
      map(nodeMap => this.searchService.transformNodes(nodeMap))
    );
  }

  ngAfterViewInit(): void {
    this.treeView.instance.collapseAll();
  }

  //use when filters and search will be implemented
  private unselectAll() {
    if (!this.treeView) {
      return;
    }
    this.treeView.instance.unselectAll();
    this.treeView.instance.collapseAll();
  }

  createChildren() {
    console.log('hey')
  //   this.searchFacade.loadTreeData(); // Load all root nodes from the API on init

  //   this.searchFacade.treeData$.subscribe((node) => {
  //     this.data = this.searchService.transformNodes(node)
  // });
  //   return this.data

}

  //TODO load schedule by click on node
  onItemExpanded(e): void {
    if (!e.node.expanded) {
      console.log(e);
      e.component.expandItem(e.itemData);
      // this.searchFacade.loadChildrenNodes(e.node.name);
      localforage.setItem('selectedSchedulePath', 'hetr/heteb');
    }
  }

  onItemClick(e) {
    console.log(e)
  }
}
