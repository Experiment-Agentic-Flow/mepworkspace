import { Injectable } from '@angular/core';
import { Resolve } from '@angular/router';
import { Observable, of, throwError } from 'rxjs';
import { Actions, ofType } from '@ngrx/effects';
import { AssembliesActions, AssembliesFacade } from '@hcworkspace/shared/estimating/custom-assemblies/data-access';
import { merge } from 'rxjs';
import { filter, switchMap, switchMapTo, take } from 'rxjs/operators';
import { StateService } from '../application-services/state.service';

@Injectable({
  providedIn: 'root',
})
export class AssembliesResolver implements Resolve<boolean> {
  constructor(private actions$: Actions, private assembliesFacade: AssembliesFacade, private state: StateService) {}

  resolve(): Observable<boolean> {
    let accessCraftTableEnabled = false;
    let rootFoldersLoaded = false;

    this.state.accessCraftTableEnabled$.pipe(take(1)).subscribe((item) => {
      accessCraftTableEnabled = item;
    });

    if (!accessCraftTableEnabled) {
      return of(false);
    }

    this.assembliesFacade.isRootFoldersLoaded$.pipe(take(1)).subscribe((item) => {
      rootFoldersLoaded = item;
    });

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
    
  }
}
