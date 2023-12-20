import { Injectable } from '@angular/core';
import { IFittingTreeViewFacade } from '../../../../../data-access/src/lib/domain/facades-models/fitting-tree-view-facade-interface';
import { Store } from '@ngrx/store';
import { Observable } from 'rxjs';
import { FittingTreeView } from '../../models/fitting-tree-view-vm';
import { GetResultInformationFromTreeViewFolder, UpdateTreeViewNodeOnExpansionChanged } from './fitting-tree-view-actions';
import { selectTreeViewItems, selectUpdatedTreeViewItem } from './fitting-tree-view-selector';

@Injectable({
  providedIn: 'root',
})
export class FittingTreeViewFacade implements IFittingTreeViewFacade {
  constructor(private store: Store) {}

  GetResultInformationFromTreeViewFolder(validItems: FittingTreeView[]) {
    this.store.dispatch(GetResultInformationFromTreeViewFolder({ treeViewItems: validItems }));
  }

  updateTreeViewNodeOnExpansionChanged(itemData: any): Observable<any> {
    this.store.dispatch(UpdateTreeViewNodeOnExpansionChanged({ treeViewItem: itemData }));
    return this.store.select(selectUpdatedTreeViewItem);
  }

  getTreeViewItems(): any {
    return this.store.select(selectTreeViewItems);
  }
}
