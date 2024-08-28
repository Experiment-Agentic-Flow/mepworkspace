import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { TrimbleContentExplorerApi } from '@hcworkspace/shared/estimating/item-library/api';
import { TrimbleContentListItem } from '../models/trimble-content-list-item.model';
import { Store } from '@ngrx/store';
import { trimbleContentExplorerQuery } from '../+state/trimble-content-explorer/trimble-content-explorer.selectors';
import * as TrimbleContentExplorerActions from '../+state/trimble-content-explorer/trimble-content-explorer.actions';

@Injectable({
  providedIn: 'root',
})
export class TrimbleContentExplorerApiService implements TrimbleContentExplorerApi {
  constructor(private store: Store) {
    this.extendedData$ = store.select(trimbleContentExplorerQuery.getExtendedData);
    this.listId$ = store.select(trimbleContentExplorerQuery.getListId);
  }
  extendedData$: Observable<TrimbleContentListItem[]>;
  listId$: Observable<string>;
  
  getExtendedData(topazIds: string[]): void {
    this.store.dispatch(TrimbleContentExplorerActions.getExtendedData({ topazIds }));
  }
}
