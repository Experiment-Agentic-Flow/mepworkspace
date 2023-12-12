import { Component, OnDestroy, OnInit } from '@angular/core';
import { FittingTreeView } from '../../../models/fitting-tree-view-vm';
import { Store } from '@ngrx/store';
import { GetTreeViewRootDirectory, UpdateTreeViewNodeOnExpansionChanged } from '../../../+state/toolbelt.actions';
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

    this.store.dispatch(GetTreeViewRootDirectory());
    this.store.select(selectTreeViewItems).subscribe(
      items => {
        this.dataSource = items;
      }
    );
  }

  onItemExpanded(e: any) {
    if (e.itemData.scheduleID == null) {
      return;
    }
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
      e.component.option('items', this.dataSource);
    });
  }

  ngOnDestroy(): void {
    if(this.subscription){
      this.subscription.unsubscribe();
    }
  }

}
