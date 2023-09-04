import { Injectable } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { ToastService } from '@hcworkspace/shared/legacy/utils-common';
import * as ContentListManagementActions from './content-list-management.actions'
import { catchError, map, switchMap } from 'rxjs/operators';
import { of } from 'rxjs';
import { ContentListManagementService } from '../services/content-list-management.service';

@Injectable()
export class ContentListManagementEffects {
  constructor(
    private readonly actions$: Actions,
    private toastService: ToastService,
    private contentListManagementService: ContentListManagementService
  ) {}

  loadContentListTreeItems$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ContentListManagementActions.loadContentListTreeItems),
      switchMap((action) =>
        this.contentListManagementService.loadContentListTreeItems(action.categories, action.parentId).pipe(
          map((contentListTreeItems) => {  
            return ContentListManagementActions.loadContentListTreeItemsSuccess({ loadedContentListTreeItems: contentListTreeItems });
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
