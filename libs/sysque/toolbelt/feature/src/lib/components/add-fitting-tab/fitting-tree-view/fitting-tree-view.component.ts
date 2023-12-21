import { Component, OnDestroy, OnInit } from '@angular/core';
import { FittingTreeView } from '../../../models/fitting-tree-view-vm';
import { Store } from '@ngrx/store';
import { GetResultInformationFromTreeViewFolder, UpdateTreeViewNodeOnExpansionChanged } from '../../../+state/toolbelt.actions';
import { selectTreeViewItems, selectUpdatedTreeViewItem } from '../../../+state/tool-belt.selector';
import { Subscription } from 'rxjs';

@Component({
  selector: 'hcworkspace-fitting-tree-view',
  templateUrl: './fitting-tree-view.component.html',
  styleUrls: ['./fitting-tree-view.component.scss'],
})
export class FittingTreeViewComponent implements OnInit, OnDestroy {
  dataSource: FittingTreeView[] = [];
  subscription: Subscription;

  constructor(public store: Store) { }

  ngOnInit(): void {
    this.store.select(selectTreeViewItems).subscribe(
      items => {
        this.dataSource = items;
      }
    );
  }

  onItemExpanded(e: any) {
    if (e.itemData.scheduleID != null) {
      this.store.dispatch(UpdateTreeViewNodeOnExpansionChanged({ treeViewItem: e.itemData }));
      this.subscription = this.store.select(selectUpdatedTreeViewItem).subscribe(x => {
        var currentItem = (e.itemData as FittingTreeView);
        if (currentItem.id === x.id) {
          currentItem.items = new Array<FittingTreeView>();
          for (let index = 0; index < x.items.length; index++) {
            x.items[index].expanded = true;
            currentItem.items.push(x.items[index]);
          }
        }
        //this is needed to refresh the treeview
        e.component?.option('items', this.dataSource);
      });
    }

    const validItems = (e.itemData as FittingTreeView).items.filter(x => x.image !== null && !x.isFolder);
    if (e.itemData.scheduleID != null || e.itemData.id.includes("\\Custom\\") || e.itemData.id.includes("\\Assemblies\\")) {
      this.store.dispatch(GetResultInformationFromTreeViewFolder({ treeViewItems: validItems }));
    }
  }

  onItemClick(e: any) {
    //show each fitting information file
    if (!e.itemData.isFolder) {
      this.store.dispatch(GetResultInformationFromTreeViewFolder({ treeViewItems: [e.itemData] }));
    } else {
      //show all fitting information files in the folder
      const validItems = (e.itemData as FittingTreeView).items.filter(x => x.image !== null && !x.isFolder);
      this.store.dispatch(GetResultInformationFromTreeViewFolder({ treeViewItems: validItems }));
    }
  }

  onItemCollapsed(e: any) {
    //on collapse, remove all items from the treeview
    this.store.dispatch(GetResultInformationFromTreeViewFolder({ treeViewItems: [] }));
    //collapse all items
    e.itemData.items.forEach(x => x.expanded = false);
    e.component?.option('items', this.dataSource);
  }

  ngOnDestroy(): void {
    if (this.subscription) {
      this.subscription.unsubscribe();
    }
  }

}
