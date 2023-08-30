import { Injectable } from '@angular/core';

import { combineLatest, Observable, of, throwError } from 'rxjs';
import { Actions, ofType } from '@ngrx/effects';
import { AssembliesActions, AssembliesFacade } from '@hcworkspace/shared/estimating/custom-assemblies/data-access';
import { merge } from 'rxjs';
import { filter, map, switchMap, switchMapTo, take } from 'rxjs/operators';
import { StateService } from '../application-services/state.service';

@Injectable({
  providedIn: 'root',
})
export class AssembliesResolver {
  constructor(private actions$: Actions, private assembliesFacade: AssembliesFacade, private state: StateService) {}

  resolve(): Observable<boolean> {
    const resolveRootFolders$ = combineLatest([
      this.state.accessCraftTableEnabled$,
      this.assembliesFacade.isRootFoldersLoaded$,
    ]).pipe(
      map(([accessCraftTableEnabled, rootFoldersLoaded]) => {
        if (!accessCraftTableEnabled) {
          return of(false);
        }
        if (rootFoldersLoaded) {
          return of(true);
        }

        this.assembliesFacade.getRootFolders();

        const success$ = this.actions$.pipe(
          ofType(AssembliesActions.getRootFoldersSuccess),
          switchMap(({ folders }) => {
            if (folders?.length) {
              return this.assembliesFacade.isRootFoldersLoaded$;
            } else {
              this.assembliesFacade.loadFoldersEmpty();
              return throwError(folders);
            }
          }),
          filter((loaded) => loaded)
        );

        const error$ = this.actions$.pipe(
          ofType(AssembliesActions.getRootFoldersFailure),
          switchMap((error) => throwError(error))
        );

        return merge(success$, error$).pipe(take(1));
      })
    );

    let result: Observable<boolean>;
    resolveRootFolders$.pipe(take(1)).subscribe((item) => {
      result = item;
    });
    return result;
  }
}
