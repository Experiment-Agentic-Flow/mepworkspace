import { Injectable } from '@angular/core';
import { Router, Resolve, RouterStateSnapshot, ActivatedRouteSnapshot } from '@angular/router';
import { Observable, of, throwError } from 'rxjs';
import { Actions, ofType } from '@ngrx/effects';
import { AssembliesActions, AssembliesFacade } from '@hcworkspace/shared/estimating/custom-assemblies/data-access';
import { merge } from 'rxjs';
import { filter, map, mapTo, switchMap, switchMapTo, take, tap } from 'rxjs/operators';

@Injectable({
  providedIn: 'root',
})
export class AssembliesResolver implements Resolve<boolean> {
  constructor(private actions$: Actions, private assembliesFacade: AssembliesFacade) {}

  resolve(route: ActivatedRouteSnapshot, state: RouterStateSnapshot): Observable<boolean> {
    // const isRootFoldersLoaded$ = this.assembliesFacade.isRootFoldersLoaded$.pipe(
    //   map((loaded) => {
    //     if (loaded) {
    //       return true;
    //     } else {
    //       this.assembliesFacade.getRootFolders();
    //     }
    //   })
    // );

    this.assembliesFacade.getRootFolders();

    const success$ = this.actions$.pipe(ofType(AssembliesActions.getRootFoldersSuccess), mapTo(true));

    //Return false to stop the resolver getting into a continual loop
    const error$ = this.actions$.pipe(ofType(AssembliesActions.getRootFoldersFailure), mapTo(false));

    //  const error$ = this.actions$.pipe(
    //   ofType(AssembliesActions.getRootFoldersFailure),
    //   switchMap((error) => throwError(error))
    // );

    const result$ = merge(success$, error$).pipe(
      take(1),
      tap((item) => console.log('Resolver value ' + item))
    );
    return result$;
  }
}
