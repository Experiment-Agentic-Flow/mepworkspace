import { Injectable } from '@angular/core';
import { Actions, ofType } from '@ngrx/effects';
import { Store } from '@ngrx/store';
import * as SearchActions from './search.actions';
import * as fromSearch from './search.reducer';
import { searchQuery } from './search.selectors';

@Injectable()
export class Vendorweb3dSearchFacade {
  treeData$ = this.store.select(searchQuery.getTreeData);
  toggleTreeView$ = this.store.select(searchQuery.getToggleTreeView);

  isLoadTreeDataCalled$ = this.actions$.pipe(ofType(SearchActions.loadTreeData));
  isLoadTreeDataSuccess$ = this.actions$.pipe(ofType(SearchActions.loadTreeDataSuccess));
  isLoadTreeDataFailure$ = this.actions$.pipe(ofType(SearchActions.loadTreeDataFailure));

  constructor(
    protected store: Store<fromSearch.SearchPartialState>,
    protected actions$: Actions
  ) {}

  loadTreeData(): void {
    this.store.dispatch(SearchActions.loadTreeData());
  }


  // loadChildren(parentName: string) {
  //   this.store.dispatch(SearchActions.loadTreeData({ parentName }));
  // }


  toggleTreeView(toggleTreeView: boolean): void {
    this.store.dispatch(SearchActions.toggleTreeView({ toggleTreeView }));
  }
}
