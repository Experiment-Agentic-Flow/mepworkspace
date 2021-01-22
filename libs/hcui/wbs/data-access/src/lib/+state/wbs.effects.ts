import { WbsReferenceData } from './../models/wbsReferenceData';
import { WbsFacade } from './wbs.facade';
import { map, switchMap, tap, withLatestFrom, catchError, take, exhaustMap } from 'rxjs/operators';
import { of } from 'rxjs';
import { Injectable } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { WbsOrganizerService } from '../services/wbs.organizer.service';
import * as WbsActions from './wbs.actions';
import { Router } from '@angular/router';
import { ToastService } from '@hcworkspace/utils-common';
import { WbsService } from '../services/wbs.service';
import { WbsStateService } from '../application-services/wbs-state.service';
import { WbsNode } from '../models/wbs-node.model';

@Injectable()
export class WbsEffects {
  WBS_REFERENCE_TREE_NAME = 'Work Breakdown';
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
          return WbsActions.setCustomerForest({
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
      withLatestFrom(this.wbsStateService.companySettings$),
      switchMap(([_, companySettings]) => {
        return this.wbsFacade
          .getWbsReferenceData(companySettings.region, companySettings.industry, this.WBS_REFERENCE_TREE_NAME)
          .pipe(
            take(1),
            map((data: WbsReferenceData) => {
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
            const nodes: WbsNode[] = result.data.items.map(
              (item) => <WbsNode>{ forestId: item.forestId, nodeId: item.id, nodeName: item.name, treeId: item.treeId }
            );
            return WbsActions.loadNodesSuccess({ payload: nodes });
          })
        );
      })
    )
  );

  prepareNodeCreation$ = createEffect(() =>
    this.actions$.pipe(
      ofType(WbsActions.prepareNodeForEstimateLineItem),
      withLatestFrom(
        this.wbsStateService.companySettings$,
        this.wbsStateService.estimateRegion$,
        this.wbsStateService.estimateIndustry$
      ),
      switchMap(([action, companySettings, region, industry]) => {
        return this.wbsFacade.getWbsReferenceData(region, industry, this.WBS_REFERENCE_TREE_NAME).pipe(
          take(1),
          map((wbsRefData: WbsReferenceData) => {
            if (wbsRefData == null) {
              return WbsActions.wbsError({ message: 'Create new tag action failed' });
            } else {
              const newNode: WbsNode = {
                nodeId: null,
                nodeName: action.nodeName,
                treeId: wbsRefData.treeId,
                forestId: companySettings.estimationSettings.wbsForestId,
              };
              return WbsActions.createNodeForEstimateLineItem({ node: newNode, item: action.item });
            }
          })
        );
      })
    )
  );

  createNode$ = createEffect(() =>
    this.actions$.pipe(
      ofType(WbsActions.createNodeForEstimateLineItem),
      switchMap(action => {
        return this.organizerService.createNode(action.node).pipe(
          map(result => {
            const resultNode: WbsNode = <WbsNode>{
              forestId: result.data.forestId,
              treeId: result.data.treeId,
              nodeId: result.data.id,
              nodeName: result.data.name
            };
            return WbsActions.createNodeForEstimateLineItemSuccess({ node: resultNode, item: action.item });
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
