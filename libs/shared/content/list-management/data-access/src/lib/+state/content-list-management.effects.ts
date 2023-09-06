import { Injectable } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
import * as ContentListManagementActions from './content-list-management.actions';
import { catchError, map, switchMap } from 'rxjs/operators';
import { of } from 'rxjs';
import { ContentListManagementService } from '../services/content-list-management.service';

@Injectable()
export class ContentListManagementEffects {
  constructor(
    private readonly actions$: Actions,
    private toastService: MepToastService,
    private contentListManagementService: ContentListManagementService
  ) {}

  categoriesUpdated$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ContentListManagementActions.categoriesUpdated),
      switchMap((action) =>
        this.contentListManagementService.loadContentListTreeItems(action.categories).pipe(
          map((contentListTreeItems) => {
            return ContentListManagementActions.loadContentListTreeItemsSuccess({
              loadedContentListTreeItems: contentListTreeItems,
            });
          }),
          catchError((error) => {
            this.toastService.error(error.message);
            return of(ContentListManagementActions.loadContentListTreeItemsFailure({ error }));
          })
        )
      )
    )
  );
}
