import { Injectable } from '@angular/core';
import { Resolve } from '@angular/router';
import { combineLatest, merge, Observable, of, throwError } from 'rxjs';
import { AssembliesActions, AssembliesFacade } from '@hcworkspace/shared/estimating/custom-assemblies/data-access';
import { map, switchMap, switchMapTo, take } from 'rxjs/operators';
import { StateService } from '../application-services/state.service';
import { Actions, ofType } from '@ngrx/effects';

@Injectable({
  providedIn: 'root',
})
//this resolver is used on estimate-takeoff and graphical-takeoff
//it try to get root folders for of Custom Assemblies.
//This is need when the application will not reach in LoginOrchestrationEffects (user refresh the page or duplicate the tab)
//This resolver should not block the navigation to estimate-takeoff or graphical-takeoff
export class AssembliesTakeoffResolver implements Resolve<boolean> {
  constructor(private actions$: Actions, private assembliesFacade: AssembliesFacade, private state: StateService) {}

  resolve(): Observable<boolean> {
    const resolveRootFolders$ = combineLatest([
      this.state.isAssembliesTakeoffEnabled$,
      this.assembliesFacade.isRootFoldersLoaded$,
    ]).pipe(
      map(([isAssembliesTakeoffEnabled, rootFoldersLoaded]) => {
        if (!isAssembliesTakeoffEnabled) {
          return of(false);
        }
        if (rootFoldersLoaded) {
          return of(true);
        }

        this.assembliesFacade.getRootFolders();

        const success$ = this.actions$.pipe(
          ofType(AssembliesActions.getRootFoldersSuccess),
          switchMapTo(this.assembliesFacade.isRootFoldersLoaded$)
        );

        const error$ = this.actions$.pipe(
          ofType(AssembliesActions.getRootFoldersFailure),
          switchMapTo(this.assembliesFacade.isRootFoldersLoaded$)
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
