import { inject } from '@angular/core';
import { ResolveFn } from '@angular/router';
import {
  TrimbleContentExplorerActions,
  TrimbleContentExplorerFacade,
} from '@hcworkspace/shared/estimating/content/item-library/data-access';
import { Actions, ofType } from '@ngrx/effects';
import { map, merge, of, switchMap, take, tap } from 'rxjs';

export const TrimbleContentExplorerResolver: ResolveFn<boolean> = () => {
  const trimbleContentExplorerFacade = inject(TrimbleContentExplorerFacade);
  const actions$ = inject(Actions);

  return trimbleContentExplorerFacade.listId$.pipe(
    take(1),
    switchMap((listId) => {
      if (!!listId) {
        return of(true); // Allow navigation if the listId is already loaded
      } else {
        trimbleContentExplorerFacade.loadList();

        const success$ = actions$.pipe(
          ofType(TrimbleContentExplorerActions.loadListSuccess, TrimbleContentExplorerActions.createListSuccess),
          map(() => true)
        );

        const error$ = actions$.pipe(
          ofType(TrimbleContentExplorerActions.loadListFailure, TrimbleContentExplorerActions.createListFailure),
          tap((error) => {
            console.error('Error:', error); // Log the error
          }),
          map(() => false)
        );

        return merge(success$, error$).pipe(take(1));
      }
    })
  );
};
