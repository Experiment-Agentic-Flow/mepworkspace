import { Injectable } from '@angular/core';
import { map, merge, switchMap, take, throwError } from 'rxjs';
import {
  TrimbleContentExplorerActions,
  TrimbleContentExplorerFacade,
} from '@hcworkspace/shared/estimating/item-library/data-access';
import { Actions, ofType } from '@ngrx/effects';

@Injectable({
  providedIn: 'root',
})
export class ItemLibraryListResolver {
  constructor(
    private trimbleContentExplorerFacade: TrimbleContentExplorerFacade,
    private actions$: Actions
  ) {}

  resolve() {
    this.trimbleContentExplorerFacade.loadList();

    const success$ = this.actions$.pipe(
      ofType(TrimbleContentExplorerActions.loadListSuccess, TrimbleContentExplorerActions.createListSuccess),
      map(() => true)
    );

    const error$ = this.actions$.pipe(
      ofType(TrimbleContentExplorerActions.loadListFailure, TrimbleContentExplorerActions.createListFailure),
      switchMap((error) => throwError(() => error))
    );
    return merge(success$, error$).pipe(take(1));
  }
}
