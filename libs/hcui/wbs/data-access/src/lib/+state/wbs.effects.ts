import { WbsReferenceData } from './../models/wbsReferenceData';
import { WbsFacade } from './wbs.facade';
import { map, switchMap, tap, catchError, take, exhaustMap, withLatestFrom, mergeMap } from 'rxjs/operators';
import { Observable, of, zip } from 'rxjs';
import { Injectable } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { WbsOrganizerService } from '../services/wbs.organizer.service';
import * as WbsActions from './wbs.actions';
import { Router } from '@angular/router';
import { LogsFacade } from '@hcworkspace/logger';
import { WbsService } from '../services/wbs.service';
import { WbsStateService } from '../application-services/wbs-state.service';
import { WbsTreeResponse } from '../models/wbsTreeResponse';
import { ServiceResponse } from 'trimble-connect-sdk';
import { WbsNode } from '@hcworkspace/data-models/estimate-models';
import { TranslocoService } from '@ngneat/transloco';

@Injectable()
export class WbsEffects {
  WBS_REFERENCE_TREE_NAME = 'Work Breakdown';
  WBS_CUSTOMER_KEY = 'MepWbsCustomerForest';

  constructor(
    private actions$: Actions<WbsActions.WbsActionsUnion>,
    private organizerService: WbsOrganizerService,
    private wbsService: WbsService,
    private logsFacade: LogsFacade,
    private router: Router,
    private wbsFacade: WbsFacade,
    private wbsStateService: WbsStateService,
    private translocoService: TranslocoService
  ) {}

  checkForCustomerWbsForest$ = createEffect(() =>
    this.actions$.pipe(
      ofType(WbsActions.checkForCustomerWbsForest),
      withLatestFrom(this.wbsStateService.companySettings$),
      map(([action, companySettings]) => {
        if (companySettings.estimationSettings?.wbsForestId == null) {
          return WbsActions.createCustomerWbsForest({
            customerId: companySettings.tenant,
            referenceTreeIdList: action.referenceTreeIdList,
          });
        } else {
          return WbsActions.setCustomerForest({
            forestId: companySettings.estimationSettings.wbsForestId,
            referenceTreeIdList: action.referenceTreeIdList,
          });
        }
      })
    )
  );

  createCustomerForest$ = createEffect(() =>
    this.actions$.pipe(
      ofType(WbsActions.createCustomerWbsForest),
      switchMap((action) => {
        //in order to create a forest, a tree is needed
        //the first tree found in referenceTreeIdList is selected to help forest creation -> both forest and tree in forest will be created
        //the additional trees which have to be created for the new forest will be created in a different action
        const firstTreeInForest = action.referenceTreeIdList[0];
        let additionalTreesForForest: string[];
        if (action.referenceTreeIdList.length > 1) {
          additionalTreesForForest = action.referenceTreeIdList.slice(1, action.referenceTreeIdList.length);
        }
        return this.organizerService
          .createCustomerForest(`${this.WBS_CUSTOMER_KEY}_${action.customerId}`, firstTreeInForest)
          .pipe(
            map((result) => {
              if (result.response.ok) {
                return WbsActions.createCustomerForestWbsSuccess({
                  wbsTreeResponse: result.data,
                  additionalTreesToCreate: additionalTreesForForest,
                });
              } else {
                const resultStatus = result.response.status;
                return WbsActions.wbsSetupError({
                  message: this.translocoService.translate(
                    'workBreakdownStructure.workBreakdownData.requestCustomerWBSForestFailedStatus',
                    { resultStatus: resultStatus }
                  ),
                  error: result.response.statusText,
                });
              }
            }),
            catchError((error) =>
              of(
                WbsActions.wbsSetupError({
                  message: this.translocoService.translate(
                    'workBreakdownStructure.workBreakdownData.requestCustomerWBSForestFailed'
                  ),
                  error,
                })
              )
            )
          );
      })
    )
  );

  loadReferenceData$ = createEffect(() =>
    this.actions$.pipe(
      ofType(WbsActions.loadWbsReferenceData),
      switchMap(() => {
        return this.wbsService.loadReferenceData().pipe(
          map((data) => {
            return WbsActions.loadWbsReferenceDataSuccess(data);
          }),
          catchError((error) =>
            of(
              WbsActions.wbsSetupError({
                message: this.translocoService.translate(
                  'workBreakdownStructure.workBreakdownData.requestWorkBreakdownDataFailed'
                ),
                error,
              })
            )
          )
        );
      })
    )
  );

  loadReferenceDataSuccess$ = createEffect(() =>
    this.actions$.pipe(
      ofType(WbsActions.loadWbsReferenceDataSuccess),
      withLatestFrom(this.wbsStateService.companySettings$),
      switchMap(([_, companySettings]) => {
        return this.wbsFacade.getRegionalWbsReferenceData(companySettings.region, this.WBS_REFERENCE_TREE_NAME).pipe(
          take(1),
          map((data: WbsReferenceData[]) => {
            if (data != null) {
              const treeIdList = data.map((item) => item.treeId);
              return WbsActions.checkForCustomerWbsForest({ referenceTreeIdList: treeIdList });
            } else {
              return WbsActions.wbsSetupError({
                message: this.translocoService.translate(
                  'workBreakdownStructure.workBreakdownData.customerWorkBreakdownDataFailed'
                ),
              });
            }
          })
        );
      })
    )
  );

  loadNodes$ = createEffect(() =>
    this.actions$.pipe(
      ofType(WbsActions.loadNodes),
      switchMap((action) => {
        return this.organizerService.listNodes(action.forestId, action.treeId).pipe(
          map((result) => {
            const nodes: WbsNode[] = result.data.items.map(
              (item) => <WbsNode>{ forestId: item.forestId, id: item.id, nodeName: item.name, treeId: item.treeId }
            );
            return WbsActions.loadNodesSuccess({ payload: nodes });
          }),
          catchError((error) => {
            this.logsFacade.saveLog(`${error.message}`, 'error');
            return of(WbsActions.loadNodesError());
          })
        );
      })
    )
  );

  prepareNodeCreation$ = createEffect(() =>
    this.actions$.pipe(
      ofType(WbsActions.prepareNodeCreation),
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
              throw new Error(
                this.translocoService.translate('workBreakdownStructure.workBreakdownData.referenceData', {
                  region: region,
                  industry: industry,
                })
              );
            } else {
              const newNode: WbsNode = {
                nodeName: action.nodeName,
                id: null,
                treeId: wbsRefData.treeId,
                forestId: companySettings.estimationSettings.wbsForestId,
              };
              return WbsActions.createNode({ node: newNode });
            }
          }),
          catchError((error) => {
            this.logsFacade.saveLog(`${error.message}`, 'error');
            return of(WbsActions.wbsError());
          })
        );
      })
    )
  );

  createNode$ = createEffect(() =>
    this.actions$.pipe(
      ofType(WbsActions.createNode),
      exhaustMap((action) => {
        return this.organizerService.createNode(action.node).pipe(
          map((result) => {
            if (result.response.ok) {
              const resultNode: WbsNode = <WbsNode>{
                forestId: result.data.forestId,
                treeId: result.data.treeId,
                id: result.data.id,
                nodeName: result.data.name,
              };
              return WbsActions.createNodeSuccess({ node: resultNode });
            } else {
              const status = result.response.status;
              const statusText = result.response.statusText;
              throw new Error(
                this.translocoService.translate(
                  'workBreakdownStructure.workBreakdownData.requestWorkBreakdownValueFailed',
                  { statusNumber: status, statusText: statusText }
                )
              );
            }
          }),
          catchError((error) => {
            this.logsFacade.saveLog(`${error.message}`, 'error');
            return of(WbsActions.wbsError());
          })
        );
      })
    )
  );

  checkExistingCustomerTrees$ = createEffect(() =>
    this.actions$.pipe(
      ofType(WbsActions.setCustomerForest),
      map((action) =>
        WbsActions.checkExistingCustomerTrees({
          forestId: action.forestId,
          referenceTreeIdList: action.referenceTreeIdList,
        })
      )
    )
  );

  setOrCreateCustomerTrees$ = createEffect(() =>
    this.actions$.pipe(
      ofType(WbsActions.checkExistingCustomerTrees),
      switchMap((action) => {
        const treesToCreate = [];
        return this.organizerService.listTrees(action.forestId).pipe(
          map((result) => {
            action.referenceTreeIdList.forEach((treeId) => {
              if (result.data.items.find((tree) => tree.id === treeId) == null) {
                treesToCreate.push(treeId);
              }
            });

            if (treesToCreate.length > 0) {
              return WbsActions.createAdditionalTreesForForest({
                forestId: action.forestId,
                referenceTreeIdList: treesToCreate,
              });
            }
            return WbsActions.setCustomerTrees({
              customerTrees: result.data.items,
            });
          }),
          catchError((error) =>
            of(
              WbsActions.wbsSetupError({
                message: this.translocoService.translate(
                  'workBreakdownStructure.workBreakdownData.requestListWorkBreakdownCategoriesFailed'
                ),
                error,
              })
            )
          )
        );
      })
    )
  );

  createAdditionalTreesForForest$ = createEffect(() =>
    this.actions$.pipe(
      ofType(WbsActions.createAdditionalTreesForForest),
      switchMap((action) => {
        const additionalTrees: Observable<ServiceResponse<WbsTreeResponse>>[] = [];
        action.referenceTreeIdList.forEach((treeId) => {
          additionalTrees.push(this.organizerService.createTree(action.forestId, treeId, this.WBS_REFERENCE_TREE_NAME));
        });
        return zip(...additionalTrees).pipe(
          map((result) =>
            WbsActions.createAdditionalTreesForForestSuccess({ customerTrees: result.map((item) => item.data) })
          ),
          catchError((error) =>
            of(
              WbsActions.wbsSetupError({
                message: this.translocoService.translate(
                  'workBreakdownStructure.workBreakdownData.requestAdditionalWorkBreakdownCategoriesFailed'
                ),
                error,
              })
            )
          )
        );
      })
    )
  );

  checkAdditionalTreesForForest$ = createEffect(() =>
    this.actions$.pipe(
      ofType(WbsActions.checkAdditionalTreesForForest),
      withLatestFrom(this.wbsFacade.customerForestId$, this.wbsFacade.additionalTreesToCreate$),
      map(([_, customerForestId, additionalTreesToCreate]) => {
        if (additionalTreesToCreate?.length > 0) {
          return WbsActions.createAdditionalTreesForForest({
            forestId: customerForestId,
            referenceTreeIdList: additionalTreesToCreate,
          });
        }

        return WbsActions.additionalTreesForForestChecked();
      })
    )
  );

  wbsSetupError$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(WbsActions.wbsSetupError),
        tap((payload) => {
          this.logsFacade.saveLog(`${payload.message}: ${payload.error?.message}`, 'error');
          this.router.navigate(['apiError']);
        })
      ),
    { dispatch: false }
  );
}
