import { Injectable } from '@angular/core';

import { SxuiProjectsActions, SxuiProjectsFacade } from '@hcworkspace/sxui/procurement-projects/data-access';
import { Actions, ofType } from '@ngrx/effects';
import { merge } from 'rxjs';
import { mapTo, take } from 'rxjs/operators';
import { BomsService } from './boms.services';

@Injectable({
  providedIn: 'root',
})
export class BomsResolverService {
  constructor(
    private actions$: Actions,
    private projectsFacade: SxuiProjectsFacade,
    private bomsService: BomsService
  ) {}

  resolve() {
    this.projectsFacade.selectedProjectId$.pipe(take(1)).subscribe((selectedProjectId) => {
      this.bomsService.loadAllBoms(selectedProjectId);
    });

    const success$ = this.actions$.pipe(ofType(SxuiProjectsActions.loadBomsSuccess), mapTo(true));

    //Return false to stop the resolver getting into a continual loop
    const error$ = this.actions$.pipe(ofType(SxuiProjectsActions.loadBomsFailure), mapTo(false));

    return merge(success$, error$).pipe(take(1));
  }
}
