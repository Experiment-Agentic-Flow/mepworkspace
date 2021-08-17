import { WbsReferenceData } from './../models/wbsReferenceData';
import { WbsFacade } from './wbs.facade';
import { map, switchMap, tap, catchError, take, exhaustMap, withLatestFrom, mergeMap } from 'rxjs/operators';
import { Observable, of, zip } from 'rxjs';
import { Inject, Injectable } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { WbsOrganizerService } from '../services/wbs.organizer.service';
import * as WbsActions from './wbs.actions';
import { Router } from '@angular/router';
import { LogsFacade } from '@hcworkspace/logger';
import { WbsService } from '../services/wbs.service';
import { WbsStateService } from '../application-services/wbs-state.service';
import { WbsTreeResponse } from '../models/wbsTreeResponse';
import { ListNodesResponse, ServiceResponse } from 'trimble-connect-sdk';
import { Tier, WbsNode, WbsTreeFilter } from '@hcworkspace/data-models/estimate-models';
import { TranslocoService } from '@ngneat/transloco';
import { WbsConfig } from '../config/wbsConfig';
import { cloneDeep } from 'lodash';
import { WbsTreeToCreate } from './../models/wbsTreeToCreate';

@Injectable()
export class WbsEffects {
  WBS_CUSTOMER_KEY = 'MepWbsCustomerForest';

  constructor(
    private actions$: Actions<WbsActions.WbsActionsUnion>,
    private organizerService: WbsOrganizerService,
    private wbsService: WbsService,
    private logsFacade: LogsFacade,
    private router: Router,
    private wbsFacade: WbsFacade,
    private wbsStateService: WbsStateService,
    private translocoService: TranslocoService,
    @Inject(WbsConfig) private wbsConfig: WbsConfig
  ) {}

  checkForCustomerWbsForest$ = createEffect(() =>
    this.actions$.pipe(
      ofType(WbsActions.checkForCustomerWbsForest),
      withLatestFrom(this.wbsStateService.companySettings$),
      map(([action, companySettings]) => {
        if (companySettings.estimationSettings?.wbsForestId == null) {
          return WbsActions.checkAndCreateCustomerWbsForest({
            customerId: companySettings.tenant,
            referenceTreeIdNameList: action.referenceTreeIdNameList,
          });
        } else {
          return WbsActions.setCustomerForest({
            forestId: companySettings.estimationSettings.wbsForestId,
            referenceTreeIdNameList: action.referenceTreeIdNameList,
          });
        }
      })
    )
  );

  checkAndCreateCustomerWbsForest$ = createEffect(() =>
    this.actions$.pipe(
      ofType(WbsActions.checkAndCreateCustomerWbsForest),
      switchMap((action) => {
        const customerForestId = `${this.WBS_CUSTOMER_KEY}_${action.customerId}_${this.wbsConfig.environmentType}`;
        return this.organizerService.listTrees(customerForestId).pipe(
          map((result) => {
            if (result.data.items.length > 0) {
              const treesToCreate: { treeId: string; treeName: string }[] = [];
              action.referenceTreeIdNameList.forEach((referenceTree) => {
                if (result.data.items.find((tree) => tree.id === referenceTree.treeId) == null) {
                  treesToCreate.push(referenceTree);
                }
              });
              const existingTrees = result.data.items.map((tree) => {
                const wbsTree = <WbsTreeResponse>tree;
                wbsTree.forestId = customerForestId;
                return wbsTree;
              });

              return WbsActions.updateWbsForestAndTrees({
                forestId: customerForestId,
                additionalTreeIdNameList: treesToCreate,
                existingTrees: existingTrees,
              });
            }

            return WbsActions.createCustomerWbsForest({
              customerId: action.customerId,
              referenceTreeIdNameList: action.referenceTreeIdNameList,
            });
          })
        );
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
        const firstTreeInForest = action.referenceTreeIdNameList[0];
        let additionalTreesForForest: { treeId: string; treeName: string }[];
        if (action.referenceTreeIdNameList.length > 1) {
          additionalTreesForForest = action.referenceTreeIdNameList.slice(1, action.referenceTreeIdNameList.length);
        }

        const customerForest = `${this.WBS_CUSTOMER_KEY}_${action.customerId}`;
        const treeToCreate: WbsTreeToCreate = <any>{
          id: firstTreeInForest.treeId,
          treeName: firstTreeInForest.treeName,
          accountPolicyClaim: action.customerId,
        };
        return this.organizerService.createCustomerForest(customerForest, treeToCreate).pipe(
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
          catchError((error) => {
            if (error.retry === true) {
              return of(
                WbsActions.checkAndCreateCustomerWbsForest({
                  customerId: action.customerId,
                  referenceTreeIdNameList: action.referenceTreeIdNameList,
                })
              );
            }
            return of(
              WbsActions.wbsSetupError({
                message: this.translocoService.translate(
                  'workBreakdownStructure.workBreakdownData.requestCustomerWBSForestFailed'
                ),
                error,
              })
            );
          })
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
      withLatestFrom(
        this.wbsStateService.companySettings$,
        this.wbsStateService.featureProWBS$,
        this.wbsStateService.featureProFixedWBS$
      ),
      switchMap(([_, companySettings, featureProWBS, featureProFixedWBS]) => {
        let tier = Tier.Base;
        if (featureProWBS && featureProFixedWBS) {
          tier = Tier.Pro;
        }

        return this.wbsFacade.getRegionalWbsReferenceDataByTier(companySettings.region, tier).pipe(
          take(1),
          map((data: WbsReferenceData[]) => {
            if (data != null) {
              const treeIdNameList: { treeId: string; treeName: string }[] = data.map<{
                treeId: string;
                treeName: string;
              }>((item) => {
                return { treeId: item.treeId, treeName: item.treeName };
              });
              return WbsActions.checkForCustomerWbsForest({ referenceTreeIdNameList: treeIdNameList });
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

  //On the first login, an user is not authorized to list nodes for a specific tree which has policy claim set with accountId (customerId)
  //The retry mechanism after refreshing the user activations and claims in Connect Organizer (refresh done in wbs.organizer.service) is handled here by returning listNodes action (currently on catchError when 'retry' boolean is true)
  loadNodes$ = createEffect(() =>
    this.actions$.pipe(
      ofType(WbsActions.loadNodes),
      switchMap((action) => {
        const loadNodesRequests: Observable<ServiceResponse<ListNodesResponse>>[] = [];
        action.treesInformation.forEach((treeInformation) => {
          loadNodesRequests.push(
            this.organizerService.listNodesWithRetry(
              treeInformation.forestId,
              treeInformation.treeId,
              treeInformation.deletedNodes
            )
          );
        });

        return zip(...loadNodesRequests).pipe(
          map((result) => {
            let nodes: WbsNode[] = [];
            result.forEach((nodeList) => {
              nodes = nodes.concat(
                nodeList.data.items.map(
                  (item) =>
                    <WbsNode>{
                      forestId: item.forestId,
                      id: item.id,
                      nodeName: item.name,
                      treeId: item.treeId,
                      deleted: item.deleted,
                      isDefaultNodeCopy:
                        item.metadata != null && item.metadata['isDefaultNodeCopy'] != null
                          ? item.metadata['isDefaultNodeCopy']
                          : false,
                    }
                )
              );
            });
            return WbsActions.loadNodesSuccess({ payload: nodes });
          }),
          catchError((error) => {
            if (error.retry === true) {
              return of(WbsActions.loadNodes({ treesInformation: action.treesInformation }));
            }
            this.logsFacade.saveLog(`${error.message}`, 'error');
            return of(WbsActions.loadNodesError());
          })
        );
      })
    )
  );

  //until tree ids are set on the estimate, the tree id will be selected from wbs reference data trees using the region, industry, tier and tree name (Pro is set to WorkBreakdown4 tree name as default)
  //TODO: HON-11026 - once the tree ids are set on the estimate, we should get the tree id through action payload => in this way we don't have to use the selector for wbs reference data
  //the tree id is set on the action payload from the place we choose to create a new node
  prepareNodeCreation$ = createEffect(() =>
    this.actions$.pipe(
      ofType(WbsActions.prepareNodeCreation),
      withLatestFrom(
        this.wbsStateService.companySettings$,
        this.wbsStateService.estimateRegion$,
        this.wbsStateService.estimateIndustry$,
        this.wbsStateService.featureProWBS$,
        this.wbsStateService.featureProFixedWBS$
      ),
      switchMap(([action, companySettings, region, industry, featureProWBS, featureProFixedWBS]) => {
        let tier = Tier.Base;
        let treeName = 'Work Breakdown';

        if (featureProWBS && featureProFixedWBS) {
          tier = Tier.Pro;
          treeName = 'WorkBreakdown4';
        }

        const wbsTreeFilter: WbsTreeFilter = {
          region: region,
          industry: industry,
          tier: tier,
          treeName: treeName,
        };

        return this.wbsFacade.getWbsReferenceData(wbsTreeFilter).pipe(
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
                deleted: false,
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
              resultNode.deleted = result.data.deleted !== undefined ? result.data.deleted : false;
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
          referenceTreeIdNameList: action.referenceTreeIdNameList,
        })
      )
    )
  );

  setOrCreateCustomerTrees$ = createEffect(() =>
    this.actions$.pipe(
      ofType(WbsActions.checkExistingCustomerTrees),
      withLatestFrom(this.wbsStateService.companySettings$),
      switchMap(([action, companySettings]) => {
        const treesToCreate: { treeId: string; treeName: string }[] = [];
        return this.organizerService.listTrees(action.forestId).pipe(
          map((result) => {
            action.referenceTreeIdNameList.forEach((referenceTree) => {
              if (result.data.items.find((tree) => tree.id === referenceTree.treeId) == null) {
                treesToCreate.push(referenceTree);
              }
            });

            if (treesToCreate.length > 0) {
              return WbsActions.createAdditionalTreesForForest({
                forestId: action.forestId,
                referenceTreeIdNameList: treesToCreate,
                customerId: companySettings.tenant,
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

  //This effect is done in case there is already an existing forest or when a new one is set for a customer and additional trees have to be created for that forest
  //The customer forest contains trees set with customer id (account id) as claim policy so only users with the specified customer id can access the trees
  //Before creating additional trees for a customer, a request to list all existing trees is done in order to not create the same tree again
  //When no tree is returned it means the user has not access to it because it is on the first login and the cache from Connect Organizer is not cleared
  //Based on the above descriptions, the retry mechanism after refreshing the user activations and claims in Connect Organizer (refresh done in wbs.organizer.service) is handled here by returning checkExistingCustomerTrees action(currently on catchError when 'retry' boolean is true)
  createAdditionalTreesForForest$ = createEffect(() =>
    this.actions$.pipe(
      ofType(WbsActions.createAdditionalTreesForForest),
      switchMap((action) => {
        const additionalTrees: Observable<ServiceResponse<WbsTreeResponse>>[] = [];
        action.referenceTreeIdNameList.forEach((referenceTree) => {
          const treeToCreate: WbsTreeToCreate = {
            forestId: action.forestId,
            id: referenceTree.treeId,
            treeName: referenceTree.treeName,
            accountPolicyClaim: action.customerId,
          };
          additionalTrees.push(this.organizerService.createTreeWithRetry(treeToCreate));
        });
        return zip(...additionalTrees).pipe(
          map((result) =>
            WbsActions.createAdditionalTreesForForestSuccess({ customerTrees: result.map((item) => item.data) })
          ),
          catchError((error) => {
            if (error.retry === true) {
              return of(
                WbsActions.checkExistingCustomerTrees({
                  forestId: action.forestId,
                  referenceTreeIdNameList: action.referenceTreeIdNameList,
                })
              );
            }
            return of(
              WbsActions.wbsSetupError({
                message: this.translocoService.translate(
                  'workBreakdownStructure.workBreakdownData.requestAdditionalWorkBreakdownCategoriesFailed'
                ),
                error,
              })
            );
          })
        );
      })
    )
  );

  checkAdditionalTreesForForest$ = createEffect(() =>
    this.actions$.pipe(
      ofType(WbsActions.checkAdditionalTreesForForest),
      withLatestFrom(
        this.wbsFacade.customerForestId$,
        this.wbsFacade.additionalTreesToCreate$,
        this.wbsStateService.companySettings$
      ),
      map(([_, customerForestId, additionalTreesToCreate, companySettings]) => {
        if (additionalTreesToCreate?.length > 0) {
          return WbsActions.createAdditionalTreesForForest({
            forestId: customerForestId,
            referenceTreeIdNameList: additionalTreesToCreate,
            customerId: companySettings.tenant,
          });
        }

        return WbsActions.additionalTreesForForestChecked();
      })
    )
  );

  bulkUpdateNodes$ = createEffect(() =>
    this.actions$.pipe(
      ofType(WbsActions.bulkUpdateNodes),
      withLatestFrom(this.wbsFacade.defaultNodeCopies$),
      exhaustMap(([action, defaultNodeCopies]) => {
        const defaultNodesToCreate = action.nodes.filter(
          (node) =>
            node.isDefaultNodeCopy === true &&
            node.deleted === false &&
            !defaultNodeCopies.some((copyNode) => copyNode.id === node.id)
        );
        const defaultNodesToDelete: WbsNode[] = [];
        return this.organizerService.bulkUpdateNodes(action.nodes, action.forestId, action.treeId).pipe(
          map((result) => {
            if (result.response.ok) {
              const resultNodes: WbsNode[] = result.data.nodes.map((node) => {
                const nodeResult = <WbsNode>{
                  id: node.id,
                  forestId: node.forestId,
                  treeId: node.treeId,
                  nodeName: node.name,
                  isDefaultNodeCopy:
                    node.metadata != null && node.metadata['isDefaultNodeCopy'] != null
                      ? node.metadata['isDefaultNodeCopy']
                      : false,
                };
                nodeResult.deleted = node.deleted !== undefined ? node.deleted : false;

                if (defaultNodesToCreate.some((defaultNode) => nodeResult.id === defaultNode.id)) {
                  //a default node copy is created only when the user deletes a default node
                  //when a default node copy is created for the first time, it is considered that the node copy should be marked as deleted
                  //a new node can not be created as deleted in trimble organizer so it has to be updated as deleted after it was created
                  nodeResult.deleted = true;
                  defaultNodesToDelete.push(nodeResult);
                }
                return nodeResult;
              });
              return WbsActions.bulkUpdateNodesSuccess({
                nodes: resultNodes,
                defaultDeletedNodes: defaultNodesToDelete,
                forestId: action.forestId,
                treeId: action.treeId,
              });
            } else {
              const resultStatus = result.response.status;
              const resultStatusText = result.response.statusText;

              throw new Error(
                this.translocoService.translate('workBreakdownStructure.workBreakdownData.bulkUpdateNodesFailed', {
                  resultStatus: resultStatus,
                  resultStatusText: resultStatusText,
                })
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

  bulkUpdateNodesSuccess$ = createEffect(() =>
    this.actions$.pipe(
      ofType(WbsActions.bulkUpdateNodesSuccess),
      map((action) =>
        WbsActions.bulkUpdateDefaultNodes({
          defaultDeletedNodes: action.defaultDeletedNodes,
          forestId: action.forestId,
          treeId: action.treeId,
        })
      )
    )
  );

  bulkUpdateDefaultNodes$ = createEffect(() =>
    this.actions$.pipe(
      ofType(WbsActions.bulkUpdateDefaultNodes),
      switchMap((action) => {
        if (action.defaultDeletedNodes == null || action.defaultDeletedNodes.length === 0) {
          return of(WbsActions.noDefaultNodeToUpdate());
        }

        return this.organizerService.bulkUpdateNodes(action.defaultDeletedNodes, action.forestId, action.treeId).pipe(
          map((result) => {
            if (result.response.ok) {
              const resultNodes: WbsNode[] = result.data.nodes.map((node) => {
                const nodeResult = <WbsNode>{
                  id: node.id,
                  forestId: node.forestId,
                  treeId: node.treeId,
                  nodeName: node.name,
                  isDefaultNodeCopy:
                    node.metadata != null && node.metadata['isDefaultNodeCopy'] != null
                      ? node.metadata['isDefaultNodeCopy']
                      : false,
                };
                nodeResult.deleted = node.deleted !== undefined ? node.deleted : false;

                return nodeResult;
              });
              return WbsActions.bulkUpdateDefaultNodesSuccess({
                nodes: resultNodes,
              });
            } else {
              const resultStatus = result.response.status;
              const resultStatusText = result.response.statusText;

              throw new Error(
                this.translocoService.translate('workBreakdownStructure.workBreakdownData.bulkUpdateNodesFailed', {
                  resultStatus: resultStatus,
                  resultStatusText: resultStatusText,
                })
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

  setOrCreateWorkBreakdown$ = createEffect(() =>
    this.actions$.pipe(
      ofType(WbsActions.setOrCreateWorkBreakdown),
      withLatestFrom(this.wbsFacade.defaultNodeCopies$, this.wbsFacade.activeWbsNodes$),
      mergeMap(([action, defaultNodeCopies, activeWbsNodes]) => {
        if (action.node.id == null && action.node.nodeName == null) {
          //no tag has been selected
          return [WbsActions.setLastUserWbsNode({ node: null })];
        } else if (action.node.id != null) {
          //the selected tag exists
          return [WbsActions.setLastUserWbsNode({ node: action.node })];
        } else {
          //check if the selected node is a default node and has a copy
          const defaultNodeCopy = cloneDeep(
            defaultNodeCopies.find((defNodeCopy) => defNodeCopy.nodeName === action.node.nodeName)
          );
          const defaultNode =
            defaultNodeCopy != null
              ? cloneDeep(activeWbsNodes.find((node) => node.id === defaultNodeCopy.id))
              : undefined;

          //if the node is a default node copy and the default node is not undefined, use the details of the default node and reactivate the copy
          //it handles the case when a user reactivates a default deleted node once an estimate line item is committed
          if (defaultNodeCopy != null && defaultNode != null) {
            defaultNodeCopy.deleted = false;
            return [
              WbsActions.setLastUserWbsNode({ node: defaultNode }),
              WbsActions.bulkUpdateNodes({
                nodes: [defaultNodeCopy],
                forestId: defaultNodeCopy.forestId,
                treeId: defaultNodeCopy.treeId,
              }),
            ];
          } else {
            return [
              WbsActions.prepareNodeCreation({
                nodeName: action.node.nodeName,
              }),
            ];
          }
        }
      })
    )
  );
}
