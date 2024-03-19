import { Injectable } from '@angular/core';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { Store } from '@ngrx/store';
import { of } from 'rxjs';
import { catchError, map, switchMap, tap, withLatestFrom } from 'rxjs/operators';
import { ContentListManagementService } from '../../services/content-list-management.service';
import { ContentListQuery } from '../content-list-management.selectors';
import { ListItemActions } from './content-list-item.actions';

@Injectable()
export class ContentListItemEffects {
  constructor(
    private readonly actions$: Actions,
    private store: Store,
    private contentListManagementService: ContentListManagementService,
    private toaster: MepToastService
  ) {}

  itemCreated$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ListItemActions.itemCreated),
      withLatestFrom(this.store.select(ContentListQuery.getSelectedList)),
      switchMap(([action, selectedList]) =>
        this.contentListManagementService.addItemToList(selectedList.id, action.item).pipe(
          map((item) => {
            return ListItemActions.itemCreatedSuccess({ item });
          }),
          catchError(() => {
            return of(ListItemActions.itemCreatedFailure({ item: action.item }));
          })
        )
      )
    )
  );

  itemUpdated$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ListItemActions.itemUpdated),
      withLatestFrom(this.store.select(ContentListQuery.getSelectedList)),
      switchMap(([action, selectedList]) =>
        this.contentListManagementService.updateItem(selectedList.id, action.itemId, action.updates).pipe(
          map((updatedItem) => {
            return ListItemActions.itemUpdatedSuccess({ item: updatedItem });
          }),
          catchError(() => {
            return of(ListItemActions.itemUpdatedFailure({ itemId: action.itemId }));
          })
        )
      )
    )
  );
}
