import { Injectable } from '@angular/core';
import { Store } from '@ngrx/store';
import * as ContentListAction from './content-list-management.actions';
import { Observable } from 'rxjs';
import { Actions, ofType } from '@ngrx/effects';

@Injectable()
export class AddListItemFacade {
  addItemSuccess$: Observable<void>;
  addItemFailure$: Observable<void>;
  constructor(private store: Store, private actions$: Actions) {
    this.addItemSuccess$ = this.actions$.pipe(ofType(ContentListAction.itemAddedToListSuccess));
    this.addItemFailure$ = this.actions$.pipe(ofType(ContentListAction.itemAddedToListFailure));
  }

  itemSelectedToAdd(itemProviderKey: string, itemId: string) {
    this.store.dispatch(ContentListAction.itemSelectedToAdd({ itemProvider: itemProviderKey, itemId }));
  }
}
