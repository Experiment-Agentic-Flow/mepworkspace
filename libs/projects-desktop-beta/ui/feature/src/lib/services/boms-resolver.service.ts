import { Injectable } from '@angular/core';
import { Resolve } from '@angular/router';
import { projects-desktop-betaProjectsActions, projects-desktop-betaProjectsFacade } from '@hcworkspace/projects-desktop-beta/ui/data-access';
import { Actions, ofType } from '@ngrx/effects';
import { merge } from 'rxjs';
import { mapTo, take } from 'rxjs/operators';

@Injectable({
  providedIn: 'root',
})
export class BomsResolverService implements Resolve<boolean> {
  constructor(private actions$: Actions, private projectsFacade: projects-desktop-betaProjectsFacade) {}

  resolve() {
    this.projectsFacade.selectedProjectId$.pipe(take(1)).subscribe((selectedProjectId) => {
      this.projectsFacade.loadBoms(selectedProjectId);
    });

    const success$ = this.actions$.pipe(ofType(projects-desktop-betaProjectsActions.loadBomsSuccess), mapTo(true));

    //Return false to stop the resolver getting into a continual loop
    const error$ = this.actions$.pipe(ofType(projects-desktop-betaProjectsActions.loadBomsFailure), mapTo(false));

    return merge(success$, error$).pipe(take(1));
  }
}
