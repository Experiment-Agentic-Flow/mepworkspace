import { Inject, Injectable } from '@angular/core';
import { Router } from '@angular/router';
import { Tier, WbsNode } from '@hcworkspace/hcui/wbs/model';
import { LogsFacade } from '@hcworkspace/shared/legacy/logger';
import { ToastService } from '@hcworkspace/shared/legacy/utils-common';
import { TranslocoService } from '@ngneat/transloco';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { Observable, of, zip } from 'rxjs';
import { catchError, exhaustMap, map, switchMap, take, tap, withLatestFrom } from 'rxjs/operators';
import { ListNodesResponse, ServiceResponse } from 'trimble-connect-sdk';
import { WbsStateService } from '../application-services/wbs-state.service';
import { WbsTreeResponse } from '../models/wbsTreeResponse';
import { WbsOrganizerService } from '../services/wbs.organizer.service';
import { WbsService } from '../services/wbs.service';
import { WbsReferenceData } from './../models/wbsReferenceData';
import { WbsTreeToCreate } from './../models/wbsTreeToCreate';
import * as WbsActions from './wbs.actions';
import { WbsFacade } from './wbs.facade';
import { ENVIRONMENT_TYPE } from '@hcworkspace/shared/platform/tokens';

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
    private toastService: ToastService,
    @Inject(ENVIRONMENT_TYPE) private environmentType: string
  ) { }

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
      withLatestFrom(this.wbsStateService.featureNewCompanyWBSPage$, this.wbsStateService.featureEstimateLevelWBS$),
      switchMap(([action, featureNewCompanyWBSPage, featureEstimateLevelWBS]) => {
        const customerForestId = `${this.WBS_CUSTOMER_KEY}_${action.customerId}_${this.environmentType}`;
        let categoriesToCreate: { treeId: string; treeName: string }[] = [];
        if (!featureNewCompanyWBSPage) {
          return this.organizerService.listTrees(customerForestId).pipe(
            map((result) => {
              if (result.data.items.length > 0) {
                action.referenceTreeIdNameList.forEach((referenceTree) => {
                  if (result.data.items.find((tree) => tree.id === referenceTree.treeId) == null) {
                    categoriesToCreate.push(referenceTree);
                  }
                });
                const existingTrees = result.data.items.map((tree) => {
                  const wbsTree = <WbsTreeResponse>tree;
                  wbsTree.forestId = customerForestId;
                  return wbsTree;
                });

                return WbsActions.updateWbsForestAndTrees({
                  forestId: customerForestId,
                  additionalTreeIdNameList: categoriesToCreate,
                  existingTrees: existingTrees,
                });
              }

              return WbsActions.createCustomerWbsForest({
                customerId: action.customerId,
                referenceTreeIdNameList: action.referenceTreeIdNameList,
              });
            })
          );
        } else {
          const loadCategoriesRequests: Observable<WbsTreeResponse>[] = [];

          action.referenceTreeIdNameList.forEach((treeInformation) => {
            let getCategoryRequest = this.wbsService.getCategory(
              treeInformation.treeId,
              customerForestId);

            //we don't need to create the workBreakdown base category when the featureEstimateLevelWBS is enabled
            if (featureEstimateLevelWBS) {
              if (treeInformation.treeName !== "Work Breakdown") {
                categoriesToCreate.push({ treeId: treeInformation.treeId, treeName: treeInformation.treeName });
              }
            }
            else {
              categoriesToCreate.push({ treeId: treeInformation.treeId, treeName: treeInformation.treeName });
            }

            loadCategoriesRequests.push(getCategoryRequest);
          }
          );

          return zip(...loadCategoriesRequests).pipe(
            map((result) => {
              let existingCategories = result.filter((category) => category != null);

              if (existingCategories != null && existingCategories.length > 0) {
                categoriesToCreate = action.referenceTreeIdNameList.filter(referenceTree =>
                  existingCategories.find((category) => category.id === referenceTree.treeId) == null);
              }

              existingCategories = existingCategories.map(tree => ({
                ...tree,
                forestId: customerForestId
              }));

              if (categoriesToCreate.length > 0) {
                return WbsActions.updateWbsForestAndTrees({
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
        }
      })
    )
  );

  createCustomerForest$ = createEffect(() =>
    this.actions$.pipe(
      ofType(WbsActions.createCustomerWbsForest),
      withLatestFrom(this.wbsStateService.featureNewCompanyWBSPage$, this.wbsStateService.featureEstimateLevelWBS$),
      switchMap(([action, featureNewCompanyWBSPage, featureEstimateLevelWBS]) => {    
        //exclude the "Work Breakdown" tree from the list of trees to be created if the featureEstimateLevelWBS is enabled
        const referenceTrees = featureEstimateLevelWBS ? action.referenceTreeIdNameList.filter((tree) => tree.treeName !== 'Work Breakdown'): action.referenceTreeIdNameList ;
        //in order to create a forest, a tree is needed
        //the first tree found in referenceTreeIdList is selected to help forest creation -> both forest and tree in forest will be created
        //the additional trees which have to be created for the new forest will be created in a different action
        const firstTreeInForest = referenceTrees[0];
        let additionalTreesForForest: { treeId: string; treeName: string }[];
        if (referenceTrees.length > 1) {
          additionalTreesForForest = referenceTrees.slice(1, referenceTrees.length);
        }

        const customerForest = `${this.WBS_CUSTOMER_KEY}_${action.customerId}`;
        const treeToCreate: WbsTreeToCreate = <any>{
          id: firstTreeInForest.treeId,
          name: firstTreeInForest.treeName,
          accountPolicyClaim: action.customerId,
        };
        if (!featureNewCompanyWBSPage) {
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
        } else {
          treeToCreate.forestId = `${customerForest}_${this.environmentType}`;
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
        }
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
      withLatestFrom(this.wbsStateService.companySettings$, this.wbsStateService.featureProFixedWBS$, this.wbsStateService.featureEstimateLevelWBS$),
      switchMap(([_, companySettings, featureProFixedWBS, featureEstimateLevelWBS]) => {
        if(!featureEstimateLevelWBS) {
          let tier = Tier.Base;
          if (featureProFixedWBS) {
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
        }
        else {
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
        }
      })
    )
  );

  //On the first login, an user is not authorized to list nodes for a specific tree which has policy claim set with accountId (customerId)
  //The retry mechanism after refreshing the user activations and claims in Connect Organizer (refresh done in wbs.organizer.service) is handled here by returning listNodes action (currently on catchError when 'retry' boolean is true)
  loadNodes$ = createEffect(() =>
    this.actions$.pipe(
      ofType(WbsActions.loadNodes),
      withLatestFrom(this.wbsStateService.featureNewCompanyWBSPage$),
      switchMap(([action, featureNewCompanyWBSPage]) => {
        if (!featureNewCompanyWBSPage) {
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
              return WbsActions.loadNodesSuccess({ tags: nodes });
            }),
            catchError((error) => {
              if (error.retry === true) {
                return of(WbsActions.loadNodes({ treesInformation: action.treesInformation }));
              }
              this.logsFacade.saveLog(`${error.message}`, 'error');
              return of(WbsActions.loadNodesError());
            })
          );
        } else {
          const loadTagsRequests: Observable<WbsNode[]>[] = [];
          action.treesInformation.forEach((treeInformation) => {
            loadTagsRequests.push(this.wbsService.loadTags(
              treeInformation.forestId,
              treeInformation.treeId,
              treeInformation.deletedNodes));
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
              this.logsFacade.saveLog(`${error.message}`, 'error');
              return of(WbsActions.loadNodesError());
            })
          )
        }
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
      withLatestFrom(this.wbsStateService.companySettings$, this.wbsStateService.featureNewCompanyWBSPage$, this.wbsStateService.featureEstimateLevelWBS$),
      switchMap(([action, companySettings, featureNewCompanyWBSPage, featureEstimateLevelWBS]) => {
        let categoriesToCreate: { treeId: string; treeName: string }[] = [];
        if (!featureNewCompanyWBSPage) {
          return this.organizerService.listTrees(action.forestId).pipe(
            map((result) => {
              action.referenceTreeIdNameList.forEach((referenceTree) => {
                if (result.data.items.find((tree) => tree.id === referenceTree.treeId) == null) {
                  categoriesToCreate.push(referenceTree);
                }
              });

              if (categoriesToCreate.length > 0) {
                return WbsActions.createAdditionalTreesForForest({
                  forestId: action.forestId,
                  referenceTreeIdNameList: categoriesToCreate,
                  customerId: companySettings.tenant,
                  existingTrees: result.data.items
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
        } else {
          const loadCategoriesRequests: Observable<WbsTreeResponse>[] = [];
          const referenceTreeWithoutBase = action.referenceTreeIdNameList.filter(tree => tree.treeName != "Work Breakdown")
          var referenceTreeIdNameList = featureEstimateLevelWBS ? referenceTreeWithoutBase : action.referenceTreeIdNameList;

          referenceTreeIdNameList.forEach((treeInformation) => {
            let getCategoryRequest = this.wbsService.getCategory(
              treeInformation.treeId,
              action.forestId);

              //we don't need to create the workBreakdown base category when the featureEstimateLevelWBS is enabled
            if (featureEstimateLevelWBS) {
              if (treeInformation.treeName !== "Work Breakdown") {
                categoriesToCreate.push({ treeId: treeInformation.treeId, treeName: treeInformation.treeName });
              }
            }
            else {
              categoriesToCreate.push({ treeId: treeInformation.treeId, treeName: treeInformation.treeName });
            }
            loadCategoriesRequests.push(getCategoryRequest);
          });

          return zip(...loadCategoriesRequests).pipe(
            map((result) => {
              let existingCategories = result.filter((category) => category != null);

              if (existingCategories != null && existingCategories.length > 0) {
                categoriesToCreate = referenceTreeIdNameList.filter(referenceTree =>
                    existingCategories.find((category) => category.id === referenceTree.treeId) == null);
              }

              if (categoriesToCreate.length > 0) {
                return WbsActions.createAdditionalTreesForForest({
                  forestId: action.forestId,
                  referenceTreeIdNameList: categoriesToCreate,
                  customerId: companySettings.tenant,
                  existingTrees: existingCategories
                });
              }

              return WbsActions.setCustomerTrees({
                customerTrees: result,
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
          )
        }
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
      withLatestFrom(this.wbsStateService.featureNewCompanyWBSPage$),
      switchMap(([action, featureNewCompanyWBSPage]) => {
        if (!featureNewCompanyWBSPage) {
          const additionalTrees: Observable<ServiceResponse<WbsTreeResponse>>[] = [];
          action.referenceTreeIdNameList.forEach((referenceTree) => {
            const treeToCreate: WbsTreeToCreate = {
              forestId: action.forestId,
              id: referenceTree.treeId,
              name: referenceTree.treeName,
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
        } else {
          let treesToCreate: WbsTreeToCreate[] = [];
          action.referenceTreeIdNameList.forEach((referenceTree) => {
            const treeToCreate: WbsTreeToCreate = {
              forestId: action.forestId,
              id: referenceTree.treeId,
              name: referenceTree.treeName,
              accountPolicyClaim: action.customerId
            };
            treesToCreate.push(treeToCreate);
          });
          return this.wbsService.createCategories(treesToCreate).pipe(
            map((result) => {
              return WbsActions.createAdditionalTreesForForestSuccess({ customerTrees: result });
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
          )
        }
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
      withLatestFrom(this.wbsFacade.defaultNodeCopies$, this.wbsStateService.featureNewCompanyWBSPage$),
      exhaustMap(([action, defaultNodeCopies, featureNewCompanyWBSPage]) => {
        const defaultNodesToCreate = action.nodes.filter(
          (node) =>
            node.isDefaultNodeCopy === true &&
            node.deleted === false &&
            !defaultNodeCopies.some((copyNode) => copyNode.id === node.id)
        );
        const defaultNodesToDelete: WbsNode[] = [];
        if (featureNewCompanyWBSPage) {
          return this.wbsService.updateWbsTags(action.nodes, action.forestId, action.treeId).pipe(
            map((result) => {
              const resultNodes: WbsNode[] = result.map((node) => {
                const nodeResult = <WbsNode>{
                  id: node.id,
                  forestId: node.forestId,
                  treeId: node.treeId,
                  nodeName: node.nodeName,
                  isDefaultNodeCopy: node.isDefaultNodeCopy != null ? node.isDefaultNodeCopy : false,
                  deleted: node.deleted != null ? node.deleted : false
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
              });
            }),
            catchError((error) => {
              this.showToasterMessage(action.nodes);
              console.error(error.message);
              return of(WbsActions.bulkUpdateNodesFailure({ nodes: action.nodes }));
            })
          );
        } else {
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
                this.showToasterMessage(action.nodes);
                console.error(result);
                return WbsActions.bulkUpdateNodesFailure({ nodes: action.nodes });
              }
            }),
            catchError((error) => {
              this.showToasterMessage(action.nodes);
              console.error(error.message);
              return of(WbsActions.bulkUpdateNodesFailure({ nodes: action.nodes }));
            })
          );
        }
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
      withLatestFrom(this.wbsStateService.featureNewCompanyWBSPage$),
      switchMap(([action, featureNewCompanyWBSPage]) => {
        if (action.defaultDeletedNodes == null || action.defaultDeletedNodes.length === 0) {
          return of(WbsActions.noDefaultNodeToUpdate());
        }
        if (featureNewCompanyWBSPage) {
          return this.wbsService.updateWbsTags(action.defaultDeletedNodes, action.forestId, action.treeId).pipe(
            map((result) => {
              const resultNodes: WbsNode[] = result.map((node) => {
                const nodeResult = <WbsNode>{
                  id: node.id,
                  forestId: node.forestId,
                  treeId: node.treeId,
                  nodeName: node.nodeName,
                  isDefaultNodeCopy:
                    node.isDefaultNodeCopy != null
                      ? node.isDefaultNodeCopy
                      : false,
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
                resultStatusText: resultStatusText
              });

              this.logsFacade.saveLog(`${error.message}`, 'error');
              return of(WbsActions.wbsError());
            })
          );
        } else {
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
        }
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

  saveWbsForEstimate$ = createEffect(() =>
    this.actions$.pipe(
      ofType(WbsActions.saveWbsForEstimate),
      switchMap((action) => {
        return this.wbsService
          .createEstimateWbs(action.wbsFilter)
          .pipe(
            map((result) => {
              return WbsActions.saveWbsForEstimateSuccess({ wbsEstimateTrees: result, estimate: action.estimate });
            }),
            catchError((error) => {
              this.logsFacade.saveLog(`${error.message}`, 'error');
              return of(WbsActions.saveWbsForEstimateError());
            })
          );
      })
    )
  );

  private showToasterMessage(actionNodes) {
    let nodes = actionNodes.filter((node) => node.deleted === true);
    if (nodes.length != 0) {
      const errorMessage = this.translocoService.translate('workBreakdownStructure.workBreakdownData.deleteTagFail');
      this.toastService.error(errorMessage);
    } else {
      const errorMessage = this.translocoService.translate('workBreakdownStructure.workBreakdownData.addTagFail');
      this.toastService.error(errorMessage);
    }
  }
}
