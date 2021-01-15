import { WbsFacade } from './wbs.facade';
import { map, switchMap, tap, withLatestFrom } from 'rxjs/operators';
import { Injectable } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { WbsOrganizerService } from '../services/wbs.organizer.service';
import * as WbsActions from './wbs.actions';
import { catchError, take } from 'rxjs/operators';
import { Router } from '@angular/router';
import { ToastService } from '@hcworkspace/utils-common';
import { WbsService } from '../services/wbs.service';
import { of } from 'rxjs';
import { WbsStateService } from '../application-services/wbs-state.service';
import { WbsNode } from '@hcworkspace/hcui/shared/ui';

@Injectable()
export class WbsEffects {
  wbsReferenceTreeName = 'Work Breakdown';
  WBS_CUSTOMER_KEY = 'MepWbsCustomerForest';

  constructor(
    private actions$: Actions<WbsActions.WbsActionsUnion>,
    private organizerService: WbsOrganizerService,
    private wbsService: WbsService,
    private toastService: ToastService,
    private router: Router,
    private wbsFacade: WbsFacade,
    private wbsStateService: WbsStateService
  ) {}

  checkForCustomerWbsForest$ = createEffect(() =>
    this.actions$.pipe(
      ofType(WbsActions.checkforCustomerWbsForest),
      withLatestFrom(this.wbsStateService.companySettings$),
      map(([action, companySettings]) => {
        if (companySettings.estimationSettings?.wbsForestId == null) {
          return WbsActions.createCustomerWbsForest({
            customerId: companySettings.tenant,
            referenceTreeId: action.referenceTreeId
          });
        } else {
          return WbsActions.customerHasWbsForest({
            forestId: companySettings.estimationSettings.wbsForestId,
            referenceTreeId: action.referenceTreeId
          });
        }
      })
    )
  );

  createCustomerForest$ = createEffect(() =>
    this.actions$.pipe(
      ofType(WbsActions.createCustomerWbsForest),
      switchMap(action =>
        this.organizerService
          .createCustomerForest(`${this.WBS_CUSTOMER_KEY}_${action.customerId}`, action.referenceTreeId)
          .pipe(
            map(result => {
              if (result.response.ok) {
                return WbsActions.createCustomerForestWbsSuccess({ wbsTreeResponse: result.data });
              } else {
                return WbsActions.wbsError({
                  message: `Create Customer Wbs Forest request failed. Status: ${result.response.status}`,
                  error: result.response.statusText
                });
              }
            })
          )
      ),
      catchError(async error => WbsActions.wbsError({ message: 'Create Customer Wbs Forest request failed!', error }))
    )
  );

  loadReferenceData$ = createEffect(() =>
    this.actions$.pipe(
      ofType(WbsActions.loadWbsReferenceData),
      switchMap(_ => {
        return this.wbsService.loadReferenceData().pipe(
          map(data => {
            return WbsActions.loadWbsReferenceDataSuccess(data);
          }),
          catchError(error => of(WbsActions.wbsError({ message: 'Load Wbs Reference Data request failed!', error })))
        );
      })
    )
  );

  loadReferenceDataSuccess$ = createEffect(() =>
    this.actions$.pipe(
      ofType(WbsActions.loadWbsReferenceDataSuccess),
      withLatestFrom(this.wbsStateService.companyRegion$, this.wbsStateService.companyIndustry$),
      switchMap(([_, region, industry]) => {
        return this.wbsFacade.getWbsByRegionIndustryName(region, industry, this.wbsReferenceTreeName).pipe(
          take(1),
          map(data => {
            if (data != null) {
              return WbsActions.checkforCustomerWbsForest({ referenceTreeId: data.treeId });
            } else {
              return WbsActions.wbsError({ message: 'Setup work breakdown for customer failed!' });
            }
          })
        );
      })
    )
  );

  loadNodes$ = createEffect(() =>
    this.actions$.pipe(
      ofType(WbsActions.loadNodes),
      switchMap(action => {
        return this.organizerService.listNodes(action.forestId, action.treeId).pipe(
          map(result => {
            const nodes: WbsNode[] = result.data.items.map(item =>
              <WbsNode>{ forestId: item.forestId, nodeId: item.id, nodeName: item.name, treeId: item.treeId }
            );
            return WbsActions.loadNodesSuccess({ payload: nodes });
          })
        );
      })
    )
  );

  wbsError$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(WbsActions.wbsError),
        tap(error => {
          this.toastService.error(`${error.message}: ${error.error?.message}`);
          this.router.navigate(['apiError']);
        })
      ),
    { dispatch: false }
  );
}
