import { Injectable } from '@angular/core';
import { ContentListItem, ResolvedListItem } from '@hcworkspace/shared/content/list-management/model';
import { Store } from '@ngrx/store';
import { ListItemActions} from './content-list-item.actions';
import { Actions, ofType } from '@ngrx/effects';
import { map } from 'rxjs/operators';

@Injectable()
export class ContentListItemFacade {
  itemCreatedSuccess$ = this.actions$.pipe(
    ofType(ListItemActions.itemCreatedSuccess),
    map((action) => action.item)
  );

  itemCreatedFailure$ = this.actions$.pipe(
    ofType(ListItemActions.itemCreatedFailure),
    map((action) => ({ item: action.item }))
  );

  itemUpdatedSuccess$ = this.actions$.pipe(
    ofType(ListItemActions.itemUpdatedSuccess),
    map((action) => action.item)
  );

  itemUpdatedFailure$ = this.actions$.pipe(
    ofType(ListItemActions.itemUpdatedFailure),
    map((action) => ({ itemId: action.itemId }))
  );

  itemCreated(item: ResolvedListItem) {
    this.store.dispatch(ListItemActions.itemCreated({ item }));
  }

  itemUpdated(itemId: string, updates: Partial<ContentListItem>) {
    this.store.dispatch(ListItemActions.itemUpdated({ itemId, updates }));
  }

  constructor(private actions$: Actions, private store: Store) {}
}
