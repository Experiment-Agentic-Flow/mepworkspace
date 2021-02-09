import { combineLatest } from 'rxjs';
import { ActivatedRouteSnapshot, Resolve, RouterStateSnapshot } from '@angular/router';
import { Injectable } from '@angular/core';
import { Actions, ofType } from '@ngrx/effects';
import { filter, map, switchMap, take } from 'rxjs/operators';
import { Observable, merge, throwError } from 'rxjs';
import { StateService } from '../application-services/state.service';
import * as WbsActions from '@hcworkspace/hcui/wbs/data-access';

@Injectable({
  providedIn: 'root',
})
export class EstimateTakeoffResolverService implements Resolve<boolean> {
  constructor(private stateService: StateService, private actions$: Actions) {}

  resolve(route: ActivatedRouteSnapshot, state: RouterStateSnapshot): Observable<boolean> {
    combineLatest([this.stateService.regionIndustryReferenceTreeId$, this.stateService.customerForest$])
      .pipe(
        filter(([treeId, customerForest]) => treeId != null && customerForest != null),
        take(1)
      )
      .subscribe(([treeId, customerForest]) => this.stateService.loadNodes(customerForest, treeId));

    const success$ = this.actions$.pipe(
      ofType(WbsActions.loadNodesSuccess),
      switchMap(() => this.stateService.customerWbsNodes$.pipe(map((res) => res != null))),
      filter((customerWbsNodes) => customerWbsNodes === true)
    );

    const error$ = this.actions$.pipe(
      ofType(WbsActions.loadNodesError),
      switchMap((error) => throwError(error))
    );

    return merge(success$, error$).pipe(take(1));
  }
}
