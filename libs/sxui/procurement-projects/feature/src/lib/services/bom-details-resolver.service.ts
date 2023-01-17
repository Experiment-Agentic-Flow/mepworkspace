import { merge } from 'rxjs';
import { mapTo, take } from 'rxjs/operators';
import { Actions, ofType } from '@ngrx/effects';
import { Injectable } from "@angular/core";
import { ActivatedRouteSnapshot, Resolve, RouterStateSnapshot } from "@angular/router";
import { SxuiProjectsActions, SxuiProjectsFacade } from "@hcworkspace/sxui/procurement-projects/data-access";

@Injectable({
  providedIn: 'root'
})

export class BomDetailsResolverService implements Resolve<boolean> {
  constructor(private projectsFacade: SxuiProjectsFacade, private actions$: Actions) { }

  resolve(route: ActivatedRouteSnapshot, state: RouterStateSnapshot) {
      this.projectsFacade.loadBom(route.params.bomId);

      const success$ = this.actions$.pipe(ofType(SxuiProjectsActions.loadBomSuccess), mapTo(true));
      const error$ = this.actions$.pipe(ofType(SxuiProjectsActions.loadBomFailure), mapTo(false));

      return merge(success$, error$).pipe(take(1));
  }
}
