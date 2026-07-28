import { Inject, Injectable } from '@angular/core';
import { Router } from '@angular/router';
import { WbsNode } from '@hcworkspace/hcui/wbs/model';
import {
  computeBottomBoundaryOrderKey,
  computeMidpointOrderKey,
  computeTopBoundaryOrderKey,
  materializeSequentialBaseline,
  requiresRebalance,
} from '@hcworkspace/hcui/wbs/util';
import { ToastService } from '@hcworkspace/shared/legacy/utils-common';
import { SortingService } from '@hcworkspace/shared/utilities/sorting';
import { TranslocoService } from '@jsverse/transloco';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { cloneDeep } from 'lodash';
import { Observable, of, zip } from 'rxjs';
import { catchError, exhaustMap, filter, map, switchMap, take, tap, withLatestFrom } from 'rxjs/operators';
import { WbsTreeResponse } from '../models/wbsTreeResponse';
import { WbsService } from '../services/wbs.service';
import { WbsReferenceData } from './../models/wbsReferenceData';
import { WbsTreeToCreate } from './../models/wbsTreeToCreate';
import * as WbsActions from './wbs.actions';
import { HcuiWbsCommands, HcuiWbsEvents } from '@hcworkspace/hcui/wbs/api';
import { WbsFacade } from './wbs.facade';
import { ENVIRONMENT_TYPE } from '@hcworkspace/shared/platform/tokens';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
import { ApplicationSettingsApi } from '@hcworkspace/shared/application-settings/api';

@Injectable()
export class WbsEffects {
  WBS_CUSTOMER_KEY = 'MepWbsCustomerForest';
  WORK_BREAKDOWN = 'Work Breakdown';

  constructor(
    private actions$: Actions<WbsActions.WbsActionsUnion>,
    private wbsService: WbsService,
    private mepToastService: MepToastService,
    private router: Router,
    private wbsFacade: WbsFacade,
    private applicationSettingsApi: ApplicationSettingsApi,
    private translocoService: TranslocoService,
    private toastService: ToastService,
    @Inject(ENVIRONMENT_TYPE) private environmentType: string
  ) {}

  checkForCustomerWbsForest$ = createEffect(() =>
    this.actions$.pipe(
      ofType(WbsActions.checkForCustomerWbsForest),
      withLatestFrom(this.applicationSettingsApi.applicationSettings$),
      switchMap(([action, companySettings]) => {
        const customerForestId = `${this.WBS_CUSTOMER_KEY}_${companySettings.tenant}_${this.environmentType}`;

        return this.wbsService.listTrees(customerForestId).pipe(
          map((result) => {
            if (result == null || result.data.items.length === 0) {
              return WbsActions.checkAndCreateCustomerWbsForest({
                customerId: companySettings.tenant,
                referenceTreeIdNameList: action.referenceTreeIdNameList,
              });
            } else {
              return WbsActions.setCustomerForest({
                forestId: customerForestId,
                referenceTreeIdNameList: action.referenceTreeIdNameList,
              });
            }
          })
        );
      })
    )
  );

  checkAndCreateCustomerWbsForest$ = createEffect(() =>
    this.actions$.pipe(
      ofType(WbsActions.checkAndCreateCustomerWbsForest),
      switchMap((action) => {
        const customerForestId = `${this.WBS_CUSTOMER_KEY}_${action.customerId}_${this.environmentType}`;

        let categoriesToCreate: { treeId: string; treeName: string }[] = [];
        const loadCategoriesRequests: Observable<WbsTreeResponse>[] = [];

        action.referenceTreeIdNameList.forEach((treeInformation) => {
          let getCategoryRequest = this.wbsService.getCategory(treeInformation.treeId, customerForestId);

          //we don't need to create the workBreakdown base category
          if (treeInformation.treeName !== this.WORK_BREAKDOWN) {
            categoriesToCreate.push({ treeId: treeInformation.treeId, treeName: treeInformation.treeName });
          }

          loadCategoriesRequests.push(getCategoryRequest);
        });

        return zip(...loadCategoriesRequests).pipe(
          map((result) => {
            let existingCategories = result.filter((category) => category != null);

            if (existingCategories != null && existingCategories.length > 0) {
              categoriesToCreate = action.referenceTreeIdNameList.filter(
                (referenceTree) =>
                  referenceTree.treeName !== this.WORK_BREAKDOWN &&
                  existingCategories.find((category) => category.id === referenceTree.treeId) == null
              );
            }

            existingCategories = existingCategories.map((tree) => ({
              ...tree,
              forestId: customerForestId,
            }));

            if (categoriesToCreate.length > 0) {
              return WbsActions.checkAdditionalTreesForForest({
                forestId: customerForestId,
                additionalTreeIdNameList: categoriesToCreate,
                existingTrees: existingCategories,
              });
            }

            return WbsActions.createCustomerWbsForest({
              customerId: action.customerId,
              referenceTreeIdNameList: action.referenceTreeIdNameList,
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

  createCustomerForest$ = createEffect(() =>
    this.actions$.pipe(
      ofType(WbsActions.createCustomerWbsForest),
      switchMap((action) => {
        //exclude the "Work Breakdown" tree from the list of trees to be created
        const referenceTrees = action.referenceTreeIdNameList.filter((tree) => tree.treeName !== this.WORK_BREAKDOWN);
        //in order to create a forest, a tree is needed
        //the first tree found in referenceTreeIdList is selected to help forest creation -> both forest and tree in forest will be created
        //the additional trees which have to be created for the new forest will be created in a different action
        const firstTreeInForest = referenceTrees[0];
        let additionalTreesForForest: { treeId: string; treeName: string }[];
        if (referenceTrees.length > 1) {
          additionalTreesForForest = referenceTrees.slice(1, referenceTrees.length);
        }

        const customerForestId = `${this.WBS_CUSTOMER_KEY}_${action.customerId}_${this.environmentType}`;

        const treeToCreate: WbsTreeToCreate = <any>{
          id: firstTreeInForest.treeId,
          name: firstTreeInForest.treeName,
          accountPolicyClaim: action.customerId,
        };
        treeToCreate.forestId = customerForestId;
        return this.wbsService.createForest(treeToCreate).pipe(
          map((result) => {
            return WbsActions.createCustomerForestWbsSuccess({
              wbsTreeResponse: result,
              additionalTreesToCreate: additionalTreesForForest,
            });
          }),
          catchError((error) => {
            if (error.retry === true) {
              return of(
                WbsActions.checkAndCreateCustomerWbsForest({
                  customerId: action.customerId,
                  referenceTreeIdNameList: referenceTrees,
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
      ofType(HcuiWbsCommands.loadWbsReferenceData),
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
      withLatestFrom(this.applicationSettingsApi.applicationSettings$),
      switchMap(([_, companySettings]) => {
        return this.wbsFacade.getRegionalWbsReferenceData(companySettings.region).pipe(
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
  //The retry mechanism after refreshing the user activations and claims in Connect Organizer (refresh done in wbsService)
  //is handled here by returning listNodes action (currently on catchError when 'retry' boolean is true)
  loadNodes$ = createEffect(() =>
    this.actions$.pipe(
      ofType(WbsActions.loadNodes),
      switchMap((action) => {
        const loadTagsRequests: Observable<WbsNode[]>[] = [];

        action.treesInformation.forEach((treeInformation) => {
          loadTagsRequests.push(
            this.wbsService.loadTags(treeInformation.forestId, treeInformation.treeId, treeInformation.deletedNodes)
          );
        });

        return zip(...loadTagsRequests).pipe(
          map((result) => {
            let tags: WbsNode[] = [];
            result.forEach((tagsList) => {
              tags = tags.concat(
                tagsList.map(
                  (tag) =>
                    <WbsNode>{
                      forestId: tag.forestId,
                      id: tag.id,
                      nodeName: tag.nodeName,
                      treeId: tag.treeId,
                      deleted: tag.deleted,
                      isDefaultNodeCopy: tag.isDefaultNodeCopy != null ? tag.isDefaultNodeCopy : false,
                      orderKey: tag.orderKey,
                    }
                )
              );
            });
            return WbsActions.loadNodesSuccess({ tags: tags });
          }),
          catchError((error) => {
            if (error.retry === true) {
              return of(WbsActions.loadNodes({ treesInformation: action.treesInformation }));
            }
            this.mepToastService.error('Something went wrong. Please try again later.');
            return of(WbsActions.loadNodesError());
          })
        );
      })
    )
  );

  createNode$ = createEffect(() =>
    this.actions$.pipe(
      ofType(WbsActions.createNode),
      exhaustMap((action) => {
        return this.wbsService.updateWbsTags([action.node], action.node.forestId, action.node.treeId).pipe(
          map((result) => {
            if (result.length > 0) {
              const resultNodes: WbsNode[] = result.map((node) => {
                const nodeResult = <WbsNode>{
                  id: node.id,
                  forestId: node.forestId,
                  treeId: node.treeId,
                  nodeName: node.nodeName,
                  deleted: node.deleted != null ? node.deleted : false,
                };
                return nodeResult;
              });

              return WbsActions.createNodeSuccess({ node: resultNodes[0] });
            } else {
              const errorMessage = this.translocoService.translate(
                'workBreakdownStructure.workBreakdownData.addTagFail'
              );
              this.toastService.error(errorMessage);
              console.error(result);
              return WbsActions.wbsError();
            }
          }),
          catchError((error) => {
            const errorMessage = this.translocoService.translate('workBreakdownStructure.workBreakdownData.addTagFail');
            this.toastService.error(errorMessage);
            console.error(error.message);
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
      withLatestFrom(this.applicationSettingsApi.applicationSettings$),
      switchMap(([action, companySettings]) => {
        let categoriesToCreate: { treeId: string; treeName: string }[] = [];
        const loadCategoriesRequests: Observable<WbsTreeResponse>[] = [];

        action.referenceTreeIdNameList.forEach((treeInformation) => {
          let getCategoryRequest = this.wbsService.getCategory(treeInformation.treeId, action.forestId);

          //we don't need to create the workBreakdown base category
          if (treeInformation.treeName !== this.WORK_BREAKDOWN) {
            categoriesToCreate.push({ treeId: treeInformation.treeId, treeName: treeInformation.treeName });
          }

          loadCategoriesRequests.push(getCategoryRequest);
        });

        return zip(...loadCategoriesRequests).pipe(
          map((result) => {
            let existingCategories = result.filter((category) => category != null);

            if (existingCategories != null && existingCategories.length > 0) {
              categoriesToCreate = action.referenceTreeIdNameList.filter(
                (referenceTree) =>
                  referenceTree.treeName !== this.WORK_BREAKDOWN &&
                  existingCategories.find((category) => category.id === referenceTree.treeId) == null
              );
            }

            if (categoriesToCreate.length > 0) {
              return WbsActions.createAdditionalTreesForForest({
                forestId: action.forestId,
                referenceTreeIdNameList: categoriesToCreate,
                customerId: companySettings.tenant,
                existingTrees: existingCategories,
              });
            }

            return HcuiWbsEvents.setCustomerTrees({
              customerTrees: existingCategories,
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
  //Based on the above descriptions, the retry mechanism after refreshing the user activations and claims in Connect Organizer (refresh done in wbsService) is handled here by returning checkExistingCustomerTrees action(currently on catchError when 'retry' boolean is true)
  createAdditionalTreesForForest$ = createEffect(() =>
    this.actions$.pipe(
      ofType(WbsActions.createAdditionalTreesForForest),
      switchMap((action) => {
        let treesToCreate: WbsTreeToCreate[] = [];
        action.referenceTreeIdNameList.forEach((referenceTree) => {
          const treeToCreate: WbsTreeToCreate = {
            forestId: action.forestId,
            id: referenceTree.treeId,
            name: referenceTree.treeName,
            accountPolicyClaim: action.customerId,
          };
          treesToCreate.push(treeToCreate);
        });
        return this.wbsService.createCategories(treesToCreate).pipe(
          map((result) => {
            return HcuiWbsEvents.createAdditionalTreesForForestSuccess({ customerTrees: result });
          }),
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
        this.applicationSettingsApi.applicationSettings$
      ),
      map(([_, customerForestId, additionalTreesToCreate, companySettings]) => {
        if (additionalTreesToCreate?.length > 0) {
          return WbsActions.createAdditionalTreesForForest({
            forestId: customerForestId,
            referenceTreeIdNameList: additionalTreesToCreate,
            customerId: companySettings.tenant,
          });
        }

        return HcuiWbsEvents.additionalTreesForForestChecked();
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
        return this.wbsService.updateWbsTags(action.nodes, action.forestId, action.treeId).pipe(
          map((result) => {
            const resultNodes: WbsNode[] = result.map((node) => {
              const nodeResult = <WbsNode>{
                id: node.id,
                forestId: node.forestId,
                treeId: node.treeId,
                nodeName: node.nodeName,
                isDefaultNodeCopy: node.isDefaultNodeCopy != null ? node.isDefaultNodeCopy : false,
                deleted: node.deleted != null ? node.deleted : false,
                orderKey: node.orderKey,
              };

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
              isReorder: action.isReorder,
            });
          }),
          catchError((error) => {
            this.showToasterMessage(action.nodes, action.isReorder);
            console.error(error.message);
            return of(WbsActions.bulkUpdateNodesFailure({ nodes: action.nodes, isReorder: action.isReorder }));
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

  reorderTag$ = createEffect(() =>
    this.actions$.pipe(
      ofType(WbsActions.reorderTag),
      withLatestFrom(this.wbsFacade.wbsNodes$),
      map(([action, wbsNodes]) => this.buildReorderBulkUpdate(action, wbsNodes)),
      filter((action): action is ReturnType<typeof WbsActions.bulkUpdateNodes> => action != null)
    )
  );

  bulkUpdateDefaultNodes$ = createEffect(() =>
    this.actions$.pipe(
      ofType(WbsActions.bulkUpdateDefaultNodes),
      switchMap((action) => {
        if (action.defaultDeletedNodes == null || action.defaultDeletedNodes.length === 0) {
          return of(WbsActions.noDefaultNodeToUpdate());
        }

        return this.wbsService.updateWbsTags(action.defaultDeletedNodes, action.forestId, action.treeId).pipe(
          map((result) => {
            const resultNodes: WbsNode[] = result.map((node) => {
              const nodeResult = <WbsNode>{
                id: node.id,
                forestId: node.forestId,
                treeId: node.treeId,
                nodeName: node.nodeName,
                isDefaultNodeCopy: node.isDefaultNodeCopy != null ? node.isDefaultNodeCopy : false,
              };
              nodeResult.deleted = node.deleted != null ? node.deleted : false;

              return nodeResult;
            });
            return WbsActions.bulkUpdateDefaultNodesSuccess({
              nodes: resultNodes,
            });
          }),
          catchError((error) => {
            const resultStatus = error.status;
            const resultStatusText = error.statusText;
            this.translocoService.translate('workBreakdownStructure.workBreakdownData.bulkUpdateNodesFailed', {
              resultStatus: resultStatus,
              resultStatusText: resultStatusText,
            });

            this.mepToastService.error('Something went wrong. Please try again later.');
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
        tap(() => {
          this.mepToastService.error('Something went wrong. Please try again later.');
          this.router.navigate(['apiError']);
        })
      ),
    { dispatch: false }
  );

  private showToasterMessage(actionNodes, isReorder?: boolean) {
    if (isReorder === true) {
      const errorMessage = this.translocoService.translate('workBreakdownStructure.workBreakdownData.reorderTagFail');
      this.toastService.error(errorMessage);
      return;
    }

    let nodes = actionNodes.filter((node) => node.deleted === true);
    if (nodes.length != 0) {
      const errorMessage = this.translocoService.translate('workBreakdownStructure.workBreakdownData.deleteTagFail');
      this.toastService.error(errorMessage);
    } else {
      const errorMessage = this.translocoService.translate('workBreakdownStructure.workBreakdownData.addTagFail');
      this.toastService.error(errorMessage);
    }
  }

   /**
   * Computes the ONE moved tag's new `orderKey` as the midpoint (or top/bottom boundary value) between its
   * new neighbors, returning a `bulkUpdateNodes` action that persists only that single node.
   */
  private buildReorderBulkUpdate(
    action: ReturnType<typeof WbsActions.reorderTag>,
    wbsNodes: WbsNode[]
  ): ReturnType<typeof WbsActions.bulkUpdateNodes> | null {
    const currentNodes = SortingService.sortByNumericProperty(cloneDeep(wbsNodes ?? []), 'orderKey', 'nodeName');
    let materializedSiblings: WbsNode[] = [];

    if (currentNodes.length > 0 && currentNodes.every((node) => node.orderKey == null)) {
      materializeSequentialBaseline(currentNodes);
      materializedSiblings = currentNodes;
    }

    const movedNode = currentNodes.find((node) => node.id === action.itemToMoveId);
    if (movedNode == null) {
      return null;
    }

    const lowerNode =
      action.lowerBoundKey != null ? currentNodes.find((node) => node.id === action.lowerBoundKey) : null;
    const upperNode =
      action.upperBoundKey != null ? currentNodes.find((node) => node.id === action.upperBoundKey) : null;

    if (
      materializedSiblings.length === 0 &&
      lowerNode != null &&
      upperNode != null &&
      requiresRebalance(lowerNode.orderKey, upperNode.orderKey)
    ) {
      materializeSequentialBaseline(currentNodes);
      materializedSiblings = currentNodes;
    }

    if (lowerNode != null && upperNode != null) {
      movedNode.orderKey = computeMidpointOrderKey(lowerNode.orderKey, upperNode.orderKey);
    } else if (lowerNode == null && upperNode != null) {
      movedNode.orderKey = computeTopBoundaryOrderKey(upperNode.orderKey);
    } else if (lowerNode != null && upperNode == null) {
      movedNode.orderKey = computeBottomBoundaryOrderKey(lowerNode.orderKey);
    } else {
      movedNode.orderKey = 1;
    }

    const nodesToPersist =
      materializedSiblings.length > 0
        ? materializedSiblings.filter((node) => node.id !== movedNode.id).concat(movedNode)
        : [movedNode];

    return WbsActions.bulkUpdateNodes({
      nodes: nodesToPersist,
      forestId: action.forestId,
      treeId: action.treeId,
      isReorder: true,
    });
  }
}
