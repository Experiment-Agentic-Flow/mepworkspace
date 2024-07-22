import { Injectable } from '@angular/core';
import { Store } from '@ngrx/store';
import { TrimbleContentExplorerActions } from './trimble-content-explorer.actions';
import { TrimbleContentExplorerPartialState } from './trimble-content-explorer.reducer';
import { trimbleContentExplorerQuery } from './trimble-content-explorer.selectors';
import { Actions, ofType } from '@ngrx/effects';
import { TrimbleContentListItemCreation, TrimbleContentProps } from '../../models/trimble-content-list-item.model';

@Injectable({
  providedIn: 'root',
})
export class TrimbleContentExplorerFacade {
  extendedData$ = this.store.select(trimbleContentExplorerQuery.getExtendedData);
  createExtendedDataItemSuccess$ = this.actions$.pipe(
    ofType(TrimbleContentExplorerActions.createExtendedDataItemSuccess)
  );
  updateExtendedDataItemSuccess$ = this.actions$.pipe(
    ofType(TrimbleContentExplorerActions.updateExtendedDataItemSuccess)
  );
  createExtendedDataItemFailure$ = this.actions$.pipe(
    ofType(TrimbleContentExplorerActions.createExtendedDataItemFailure)
  );
  updateExtendedDataItemFailure$ = this.actions$.pipe(ofType(TrimbleContentExplorerActions.updateExtendedDataItemFailure));
  itemDeletedSuccess$ = this.actions$.pipe(ofType(TrimbleContentExplorerActions.deleteExtendedDataItemSuccess));
  itemDeletedFailure$ = this.actions$.pipe(ofType(TrimbleContentExplorerActions.deleteExtendedDataItemFailure));

  constructor(private actions$: Actions, protected store: Store<TrimbleContentExplorerPartialState>) {}

  getExtendedData(topazIds: string[]) {
    this.store.dispatch(TrimbleContentExplorerActions.getExtendedData({ topazIds }));
  }

  loadList(): void {
    this.store.dispatch(TrimbleContentExplorerActions.loadList());
  }

  updateExtendedDataItem(itemId: string, itemProps: Partial<TrimbleContentProps>): void {
    this.store.dispatch(TrimbleContentExplorerActions.updateExtendedDataItem({ itemId, itemProps }));
  }

  createExtendedDataItem(item: TrimbleContentListItemCreation): void {
    this.store.dispatch(TrimbleContentExplorerActions.createExtendedDataItem({ item }));
  }

  deleteExtendedDataItem(itemId: string): void {
    this.store.dispatch(TrimbleContentExplorerActions.deleteExtendedDataItem({ itemId }));
  }
}
