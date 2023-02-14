import { Injectable } from '@angular/core';
import { Resolve } from '@angular/router';
import { BehaviorSubject, combineLatest, Observable, of, Subject, throwError } from 'rxjs';
import { Actions, ofType } from '@ngrx/effects';
import { AssembliesActions, AssembliesFacade } from '@hcworkspace/shared/estimating/custom-assemblies/data-access';
import { merge } from 'rxjs';
import { filter, map, mapTo, switchMap, switchMapTo, take } from 'rxjs/operators';
import { StateService } from '../application-services/state.service';

@Injectable({
  providedIn: 'root',
})
export class AssembliesResolver implements Resolve<Observable<boolean>> {
  constructor(private actions$: Actions, private assembliesFacade: AssembliesFacade, private state: StateService) {}

  resolve(): Observable<Observable<boolean>> {
    const resolveRootFolders$ = combineLatest([
      this.state.accessCraftTableEnabled$,
      this.assembliesFacade.isRootFoldersLoaded$,
    ]).pipe(
      map(([accessCraftTableEnabled, rootFoldersLoaded]) => {
        if (!accessCraftTableEnabled) {
          return of(false);
        }
        if (accessCraftTableEnabled && rootFoldersLoaded) {
          return of(true);
        }

        this.assembliesFacade.getRootFolders();

        const success$ = this.actions$.pipe(
          ofType(AssembliesActions.getRootFoldersSuccess),
          switchMapTo(this.assembliesFacade.isRootFoldersLoaded$),
          filter((loaded) => loaded === true)
        );

        const error$ = this.actions$.pipe(
          ofType(AssembliesActions.getRootFoldersFailure),
          switchMap((error) => throwError(error))
        );

        return merge(success$, error$).pipe(take(1));
      })
    );
    return resolveRootFolders$;
  }
}
