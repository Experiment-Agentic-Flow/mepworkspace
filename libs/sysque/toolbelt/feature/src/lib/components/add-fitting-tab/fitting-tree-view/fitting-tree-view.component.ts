/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Component, Inject, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { FittingTreeView } from '../../../models/fitting-tree-view-vm';
import { Subscription, take } from 'rxjs';
import {
  FITTING_TREE_VIEW_FACADE_TOKEN,
  IFittingTreeViewFacade,
} from '../../../../../../../toolbelt/data-access/src/lib/domain/facades-models/fitting-tree-view-facade-interface';
import { DxTreeViewComponent } from 'devextreme-angular';
import { GlobalConstants } from '../../../constants/global-constants';

@Component({
  selector: 'sysque-fitting-tree-view',
  templateUrl: './fitting-tree-view.component.html',
  styleUrls: ['./fitting-tree-view.component.scss'],
})
export class FittingTreeViewComponent implements OnInit, OnDestroy {
  @ViewChild(DxTreeViewComponent, { static: false }) treeView: DxTreeViewComponent;
  dataSource: FittingTreeView[] = [];
  subscription: Subscription;

  constructor(@Inject(FITTING_TREE_VIEW_FACADE_TOKEN) public fittingTreeViewFacade: IFittingTreeViewFacade) {}

  public ngOnInit(): void {
    this.fittingTreeViewFacade.getTreeViewItems().subscribe((items) => {
      this.dataSource = items;
    });

    this.fittingTreeViewFacade.getLocalStorageUpdate().subscribe((key) => {
      if (key === GlobalConstants.SELECTED_TAB_TREE_VIEW) {
        this.treeView.instance.collapseAll();
      }
    });

    this.fittingTreeViewFacade.setFittingTreeViewInstance(this);
  }

  public async onItemExpanded(e: any): Promise<void> {
    this.fittingTreeViewFacade.updateSelectorForResult();
    let item = e.itemData === undefined ? e : e.itemData;
    item = await this.expandItem(item);
    console.log(item);
    e.component?.option('items', this.dataSource);

    const validItems = (item as FittingTreeView).items.filter((x) => x.image !== null && !x.isFolder);
    if (item.scheduleID != null || item.id.includes('\\Custom\\') || item.id.includes('\\Assemblies\\')) {
      this.fittingTreeViewFacade.getResultInformationFromTreeViewFolder(validItems);
    }
    localStorage.setItem('selectorForResult', 'treeView');
  }

  public async expandItem(item: FittingTreeView): Promise<FittingTreeView> {
    if (item.scheduleID !== null) {
      let result = await this.fittingTreeViewFacade.updateTreeViewNodeOnExpansionChanged(item);
      var currentItem = item as FittingTreeView;

      if (currentItem.id === result.id) {
        currentItem.items = new Array<FittingTreeView>();
        for (let index = 0; index < result.items.length; index++) {
          result.items[index].expanded = true;
          currentItem.items.push(result.items[index]);
        }
      }
    }

    return item;
  }

  public onItemClick(e: any): void {
    //show each fitting information file
    const item = e.itemData === undefined ? e : e.itemData;
    if (!item.isFolder) {
      this.fittingTreeViewFacade.getResultInformationFromTreeViewFolder([item]);
    } else {
      //show all fitting information files in the folder
      const validItems = (item as FittingTreeView).items.filter((x) => x.image !== null && !x.isFolder);
      this.fittingTreeViewFacade.getResultInformationFromTreeViewFolder(validItems);
    }
  }

  public onItemCollapsed(e: any): void {
    const selectedNode = e.node.itemData.items;

    this.fittingTreeViewFacade.getResultInformationFromTreeViewFolder([]);
    if (selectedNode) {
      selectedNode.forEach((child) => {
        child.expanded = false;
        this.treeView.instance.collapseItem(child.id);
      });
    }
  }

  public showInEnclosingFolder(item: FittingTreeView): void {
    this.treeView.instance.scrollToItem(item);
  }

  public ngOnDestroy(): void {
    if (this.subscription) {
      this.subscription.unsubscribe();
    }
  }
}
