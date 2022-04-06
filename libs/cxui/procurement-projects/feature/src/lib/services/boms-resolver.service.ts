import { Injectable } from '@angular/core';
import { Resolve } from '@angular/router';
import { CxuiProjectsActions, CxuiProjectsFacade } from '@hcworkspace/cxui/procurement-projects/data-access';
import { Actions, ofType } from '@ngrx/effects';
import { merge } from 'rxjs';
import { mapTo, take } from 'rxjs/operators';

@Injectable({
  providedIn: 'root',
})
export class BomsResolverService implements Resolve<boolean> {
  constructor(private actions$: Actions, private projectsFacade: CxuiProjectsFacade) {}

  resolve() {
    this.projectsFacade.selectedProjectId$.pipe(take(1)).subscribe((selectedProjectId) => {
      this.projectsFacade.loadBoms(selectedProjectId);
    });

    const success$ = this.actions$.pipe(ofType(CxuiProjectsActions.loadBomsSuccess), mapTo(true));

    //Return false to stop the resolver getting into a continual loop
    const error$ = this.actions$.pipe(ofType(CxuiProjectsActions.loadBomsFailure), mapTo(false));

    return merge(success$, error$).pipe(take(1));
  }
}
