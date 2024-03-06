/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { ChangeDetectorRef, Component, Inject, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { FittingTreeView } from '../../../models/fitting-tree-view-vm';
import { Subscription } from 'rxjs';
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

  constructor(
    @Inject(FITTING_TREE_VIEW_FACADE_TOKEN) public fittingTreeViewFacade: IFittingTreeViewFacade,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.fittingTreeViewFacade.getTreeViewItems().subscribe((items) => {
      this.dataSource = items;
    });

    this.fittingTreeViewFacade.getLocalStorageUpdate().subscribe((key) => {
      if (key === GlobalConstants.SELECTED_TAB_TREE_VIEW) {
        this.treeView.instance.unselectAll();
      }
    });
  }

  onItemExpanded(e: any) {
    this.fittingTreeViewFacade.updateSelectorForResult();
    if (e.itemData.scheduleID != null) {
      this.subscription = this.fittingTreeViewFacade.updateTreeViewNodeOnExpansionChanged(e.itemData).subscribe((x) => {
        var currentItem = e.itemData as FittingTreeView;
        if (currentItem.id === x.id) {
          currentItem.items = new Array<FittingTreeView>();
          for (let index = 0; index < x.items.length; index++) {
            x.items[index].expanded = true;
            currentItem.items.push(x.items[index]);
          }
        }
        e.component?.option('items', this.dataSource);
      });
    }

    const validItems = (e.itemData as FittingTreeView).items.filter((x) => x.image !== null && !x.isFolder);
    if (
      e.itemData.scheduleID != null ||
      e.itemData.id.includes('\\Custom\\') ||
      e.itemData.id.includes('\\Assemblies\\')
    ) {
      this.fittingTreeViewFacade.getResultInformationFromTreeViewFolder(validItems);
    }
    localStorage.setItem('selectorForResult', 'treeView');
    this.cdr.detectChanges();
  }

  onItemClick(e: any) {
    //show each fitting information file
    if (!e.itemData.isFolder) {
      this.fittingTreeViewFacade.getResultInformationFromTreeViewFolder(e.itemData);
    } else {
      //show all fitting information files in the folder
      const validItems = (e.itemData as FittingTreeView).items.filter((x) => x.image !== null && !x.isFolder);
      this.fittingTreeViewFacade.getResultInformationFromTreeViewFolder(validItems);
    }
  }

  onItemCollapsed(e: any) {
    const selectedNode = e.node.itemData.items;

    this.fittingTreeViewFacade.getResultInformationFromTreeViewFolder([]);
    if (selectedNode) {
      selectedNode.forEach((child) => {
        child.expanded = false;
        this.treeView.instance.collapseItem(child.id);
      });
    }
  }

  ngOnDestroy(): void {
    if (this.subscription) {
      this.subscription.unsubscribe();
    }
  }
}
