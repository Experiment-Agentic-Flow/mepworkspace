import { Injectable } from '@angular/core';
import { Store } from '@ngrx/store';
import { TrimbleContentExplorerActions } from './trimble-content-explorer.actions';
import { TrimbleContentExplorerPartialState } from './trimble-content-explorer.reducer';
import { trimbleContentExplorerQuery } from './trimble-content-explorer.selectors';
import { Actions, ofType } from '@ngrx/effects';
import {
  ExtendedDiscoveryItem,
  TrimbleContentListItemCreation,
  TrimbleContentProps,
} from '../../models/trimble-content-list-item.model';

@Injectable({
  providedIn: 'root',
})
export class TrimbleContentExplorerFacade {
  extendedData$ = this.store.select(trimbleContentExplorerQuery.getExtendedData);
  listId$ = this.store.select(trimbleContentExplorerQuery.getListId);
  extendedDataLoadedSuccessfully$ = this.store.select(trimbleContentExplorerQuery.getExtendedDataLoadedSuccessfully);
  createExtendedDataItemSuccess$ = this.actions$.pipe(
    ofType(TrimbleContentExplorerActions.createExtendedDataItemSuccess)
  );
  createExtendedDataItemFailure$ = this.actions$.pipe(
    ofType(TrimbleContentExplorerActions.createExtendedDataItemFailure)
  );
  updateExtendedDataItemSuccess$ = this.actions$.pipe(
    ofType(TrimbleContentExplorerActions.updateExtendedDataItemSuccess)
  );
  updateExtendedDataItemFailure$ = this.actions$.pipe(
    ofType(TrimbleContentExplorerActions.updateExtendedDataItemFailure)
  );
  deleteExtendedDataItemSuccess$ = this.actions$.pipe(
    ofType(TrimbleContentExplorerActions.deleteExtendedDataItemSuccess)
  );
  deleteExtendedDataItemFailure$ = this.actions$.pipe(
    ofType(TrimbleContentExplorerActions.deleteExtendedDataItemFailure)
  );
  getExtendedDataFailure$ = this.actions$.pipe(ofType(TrimbleContentExplorerActions.getExtendedDataFailure));

  constructor(
    private actions$: Actions,
    protected store: Store<TrimbleContentExplorerPartialState>
  ) {}

  getExtendedData(topazIds: string[]) {
    this.store.dispatch(TrimbleContentExplorerActions.getExtendedData({ topazIds }));
  }

  loadList(): void {
    this.store.dispatch(TrimbleContentExplorerActions.loadList());
  }

  updateExtendedDataItem(
    itemId: string,
    updatedItemProps: Partial<TrimbleContentProps>,
    deletedItemProps: Partial<TrimbleContentProps>
  ): void {
    this.store.dispatch(
      TrimbleContentExplorerActions.updateExtendedDataItem({ itemId, updatedItemProps, deletedItemProps })
    );
  }

  createExtendedDataItem(item: TrimbleContentListItemCreation): void {
    this.store.dispatch(TrimbleContentExplorerActions.createExtendedDataItem({ item }));
  }

  deleteExtendedDataItem(itemId: string): void {
    this.store.dispatch(TrimbleContentExplorerActions.deleteExtendedDataItem({ itemId }));
  }

  resetLoadedExtendedDataSuccessfully() {
    this.store.dispatch(TrimbleContentExplorerActions.resetLoadedExtendedDataSuccessfully());
  }
}
