import { Injectable } from '@angular/core';
import { Store } from '@ngrx/store';
import * as TrimbleContentExplorerActions from './trimble-content-explorer.actions';
import { TrimbleContentExplorerPartialState } from "./trimble-content-explorer.reducer";
import { trimbleContentExpolorerQuery } from "./trimble-content-explorer.selectors";
import { Actions, ofType } from "@ngrx/effects";
import { TrimbleContentListItemCreation, TrimbleContentProps } from "../../models/trimble-content-list-item.model";

@Injectable({
  providedIn: 'root',
})
export class TrimbleContentExplorerFacade {
  extendedData$ = this.store.select(trimbleContentExpolorerQuery.getExtendedData);
  itemSavedSuccess$ = this.actions$.pipe(ofType(TrimbleContentExplorerActions.itemSavedSuccess));
  itemSavedFailure$ = this.actions$.pipe(ofType(TrimbleContentExplorerActions.itemSavedFailure));

  constructor(private actions$: Actions, protected store: Store<TrimbleContentExplorerPartialState>) {}

  getExtendedData(topazIds: string[]) {
    this.store.dispatch(TrimbleContentExplorerActions.getExtendedData({ topazIds }));
  }
  
  loadList(): void {
    this.store.dispatch(TrimbleContentExplorerActions.loadList());
  }

  updateExtendedData(itemId: string, itemProps: Partial<TrimbleContentProps> ): void {
    this.store.dispatch(TrimbleContentExplorerActions.updateExtendedData({ itemId, itemProps }));
  }
  
  createExtendedDataItem(item: TrimbleContentListItemCreation): void {
    this.store.dispatch(TrimbleContentExplorerActions.createExtendedDataItem({ item }));
  }

}
