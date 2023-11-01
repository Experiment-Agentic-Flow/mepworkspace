import { Injectable } from '@angular/core';
import { View } from '@hcworkspace/shared/estimating/drawing-views/model';
import { createEffect, Actions, ofType } from '@ngrx/effects';
import { fetch } from '@ngrx/router-store/data-persistence';
import { of } from 'rxjs';
import { catchError, map, switchMap, withLatestFrom } from 'rxjs/operators';
import { ViewsStateService } from '../application-services/views-state-service';
import { ViewsService } from '../services/views.service';

import * as ViewsActions from './views.actions';

@Injectable()
export class ViewsEffects {
  constructor(
    private readonly actions$: Actions,
    private viewsService: ViewsService,
    private stateService: ViewsStateService
  ) {}

  loadViews$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ViewsActions.loadViews),
      switchMap((payload) => {
        return this.viewsService.getViewsForEstimate(payload.estimateJobId).pipe(
          map((data) => {
            return ViewsActions.loadViewsSuccess({ views: data });
          }),
          catchError(() => {
            return of(ViewsActions.loadViewsFailure());
          })
        );
      })
    )
  );

  savePinnedView$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ViewsActions.createPinnedView),
      withLatestFrom(this.stateService.userId$, this.stateService.userName$, this.stateService.customerId$),
      switchMap(([payload, userId, userName, customerId]) => {
        const newView = payload.view;
        newView.userId = userId;
        newView.userName = userName;
        newView.companyId = customerId;
        return this.viewsService.createPinnedView(payload.view).pipe(
          map((data) => {
            return ViewsActions.createPinnedViewSuccess({ view: data });
          }),
          catchError(() => {
            return of(ViewsActions.createPinnedViewFailure());
          })
        );
      })
    )
  );

  saveLinkedView$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ViewsActions.createLinkedView),
      withLatestFrom(this.stateService.userId$, this.stateService.userName$, this.stateService.customerId$),
      switchMap(([payload, userId, userName, customerId]) => {
        payload.openingLink.userId = userId;
        payload.openingLink.userName = userName;
        payload.openingLink.companyId = customerId;

        payload.closingLink.userId = userId;
        payload.closingLink.userName = userName;
        payload.closingLink.companyId = customerId;

        return this.viewsService.createLinkedView(payload.openingLink, payload.closingLink).pipe(
          map((data) => {
            return ViewsActions.createLinkedViewSuccess({ linkedViews: data });
          }),
          catchError(() => {
            return of(ViewsActions.createLinkedViewFailure());
          })
        );
      })
    )
  );

  deletePinnedView$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ViewsActions.deletePinnedView),
      switchMap((payload) => {
        return this.viewsService.deletePinnedView(payload.view).pipe(
          map(() => {
            return ViewsActions.deletePinnedViewSuccess({ viewId: payload.view.id });
          }),
          catchError(() => {
            return of(ViewsActions.deletePinnedViewFailure());
          })
        );
      })
    )
  );
}
