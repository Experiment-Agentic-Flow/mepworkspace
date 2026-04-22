import { Inject, Injectable } from '@angular/core';
import {
  LayerMetadata,
  LayerNode,
  LayerTemplate,
  LayerTemplateMetadata,
  LayerTemplateTreeToCreate,
  LayerTemplateTreeToUpdate,
  LayerTreeToCreate,
} from '@hcworkspace/shared/estimating/annotation-layers/model';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';
import { CustomerApi } from '@hcworkspace/shared/platform/mep-license/api';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
import { retryRequestWithIncrementalDelay } from '@hcworkspace/shared/utilities/retry-strategy';
import { TranslocoService } from '@jsverse/transloco';
import { Actions, OnInitEffects, createEffect, ofType } from '@ngrx/effects';
import { fetch } from '@ngrx/router-store/data-persistence';
import { Action } from '@ngrx/store';
import { of } from 'rxjs';
import { catchError, filter, map, mergeMap, switchMap, withLatestFrom } from 'rxjs/operators';
import { NodeResponse } from 'trimble-connect-sdk';
import { LayersConfig } from '../config/layersConfig';
import { LayersOrganizerService } from '../services/layers-organizer.service';
import * as LayersActions from './layers.actions';
import { LayersFacade } from './layers.facade';

@Injectable()
export class LayersEffects implements OnInitEffects {
  LAYERS_FOREST_KEY = 'MepLayersCustomerForest';
  LAYER_TEMPLATES_FOREST_KEY = 'MepLayerTemplatesCustomerForest';
  LAYERS_TREE_KEY = 'LayersTree';
  LAYER_TEMPLATES_TREE_KEY = 'LayerTemplatesTree';

  constructor(
    private actions$: Actions<LayersActions.layersActionsUnion>,
    private organizerService: LayersOrganizerService,
    private layersFacade: LayersFacade,
    private toastService: MepToastService,
    private translocoService: TranslocoService,
    private customerApi: CustomerApi,
    private estimatesApi: EstimatesApi,
    @Inject(LayersConfig) private layersConfig: LayersConfig
  ) {}

  ngrxOnInitEffects(): Action {
    return { type: LayersActions.layersEffectsInit.type };
  }

  initializeLayersForest$ = createEffect(() =>
    this.actions$.pipe(
      ofType(LayersActions.initializeLayersForest),
      withLatestFrom(this.customerApi.customerId$),
      fetch({
        run: (action, customerId) => {
          const customerLayersForestId = `${this.LAYERS_FOREST_KEY}_${customerId}_${this.layersConfig.environmentType}`;
          return LayersActions.initializeLayersForestSuccess({ forestId: customerLayersForestId });
        },
        onError: (action, error) => {
          this.toastService.error('Something went wrong. Please try again later.');
          return LayersActions.initializeLayersForestFailure({ error });
        },
      })
    )
  );

  initializeEstimateTree$ = createEffect(() =>
    this.actions$.pipe(
      ofType(LayersActions.initializeEstimateTree),
      withLatestFrom(this.estimatesApi.selectedEstimateId$),
      fetch({
        run: (action, estimateId) => {
          const estimateTreeId = `${this.LAYERS_TREE_KEY}_${estimateId}`;
          return LayersActions.initializeEstimateTreeSuccess({ treeId: estimateTreeId });
        },
        onError: (action, error) => {
          this.toastService.error('Something went wrong. Please try again later.');
          return LayersActions.initializeEstimateTreeFailure({ error });
        },
      })
    )
  );

  initializeEstimateTreeSuccess$ = createEffect(() =>
    this.actions$.pipe(
      ofType(LayersActions.initializeEstimateTreeSuccess),
      withLatestFrom(this.layersFacade.activeForestId$),
      switchMap(([action, forestId]) => {
        return of(LayersActions.checkAndCreateLayersTree({ forestId: forestId, treeId: action.treeId }));
      })
    )
  );

  checkAndCreateLayersTree$ = createEffect(() =>
    this.actions$.pipe(
      ofType(LayersActions.checkAndCreateLayersTree),
      withLatestFrom(this.customerApi.customerId$),
      switchMap(([action, customerId]) => {
        return this.organizerService.getTree(action.forestId, action.treeId).pipe(
          map((result) => {
            if (result.response.ok) {
              return LayersActions.checkAndCreateLayersTreeSuccess({
                treeDetail: result.data,
              });
            }

            return LayersActions.createLayerTree({
              forestId: action.forestId,
              treeId: action.treeId,
              customerId: customerId,
            });
          }),
          catchError((error) => {
            if (error.errorCode === 'DELETED') {
              return of(LayersActions.restoreLayerTree({ forestId: action.forestId, treeId: action.treeId }));
            }

            if (error.response?.status === 404) {
              return of(
                LayersActions.createLayerTree({
                  forestId: action.forestId,
                  treeId: action.treeId,
                  customerId: customerId,
                })
              );
            }
            this.toastService.error('Something went wrong. Please try again later.');
            return of(LayersActions.checkAndCreateLayersTreeFailure({ error }));
          })
        );
      })
    )
  );

  createLayerTree$ = createEffect(() =>
    this.actions$.pipe(
      ofType(LayersActions.createLayerTree),
      switchMap((action) => {
        const treeToCreate: LayerTreeToCreate = {
          forestId: action.forestId,
          id: action.treeId,
          treeName: action.treeId,
          accountPolicyClaim: action.customerId,
        };

        return this.organizerService.createTreeWithRetry(treeToCreate).pipe(
          map((result) => {
            if (result.response.ok) {
              return LayersActions.createLayerTreeSuccess({
                treeDetail: result.data,
              });
            }
            return LayersActions.createLayerTreeFailure({
              error: result.response.statusText,
            });
          }),
          catchError((error) => of(LayersActions.createLayerTreeFailure({ error })))
        );
      })
    )
  );

  restoreLayerTree$ = createEffect(() =>
    this.actions$.pipe(
      ofType(LayersActions.restoreLayerTree),
      switchMap((action) => {
        return this.organizerService.restoreTree(action.forestId, action.treeId).pipe(
          map((tree) => {
            if (tree) {
              return LayersActions.restoreLayerTreeSuccess({
                treeDetail: tree,
              });
            }

            return LayersActions.restoreLayerTreeFailure({ error: 'Tree not found' });
          }),
          catchError((error) => of(LayersActions.restoreLayerTreeFailure({ error })))
        );
      })
    )
  );

  createNode$ = createEffect(() =>
    this.actions$.pipe(
      ofType(LayersActions.addLayerNode),
      withLatestFrom(this.layersFacade.activeForestId$, this.layersFacade.activeTreeId$),
      switchMap(([action, forestId, treeId]) => {
        const nodeToCreate: LayerNode = <LayerNode>{
          forestId: forestId,
          treeId: treeId,
          nodeName: action.layerName,
          metadata: <LayerMetadata>{
            styleReferenceId: action.styleId,
          },
        };

        return this.organizerService.createNode(nodeToCreate).pipe(
          map((result) => {
            if (result.response.ok) {
              const resultNode: LayerNode = {
                forestId: result.data.forestId,
                treeId: result.data.treeId,
                id: result.data.id,
                nodeName: result.data.name ? result.data.name : result.data.id,
                metadata: nodeToCreate.metadata,
              };

              resultNode.deleted = result.data.deleted !== undefined ? result.data.deleted : false;

              return LayersActions.addLayerNodeSuccess({ node: resultNode });
            } else {
              const statusText = result.response.statusText;
              this.toastService.error('Something went wrong. Please try again later.');
              return LayersActions.addLayerNodeFailure({ error: statusText });
            }
          }),
          catchError((error) => {
            this.toastService.error('Something went wrong. Please try again later.');
            return of(LayersActions.addLayerNodeFailure({ error }));
          })
        );
      })
    )
  );

  editLayerNode$ = createEffect(() =>
    this.actions$.pipe(
      ofType(LayersActions.editLayerNode),
      withLatestFrom(this.layersFacade.activeForestId$, this.layersFacade.activeTreeId$),
      switchMap(([action, forestId, treeId]) => {
        const nodeToCreate: LayerNode = <LayerNode>{
          forestId: forestId,
          treeId: treeId,
          id: action.layerId,
          nodeName: action.layerName,
          metadata: <LayerMetadata>{
            styleReferenceId: action.styleId,
          },
        };

        return this.organizerService.editNode(nodeToCreate).pipe(
          map((result) => {
            if (result.response.ok) {
              const resultNode: LayerNode = {
                forestId: result.data.forestId,
                treeId: result.data.treeId,
                id: result.data.id,
                nodeName: result.data.name ? result.data.name : result.data.id,
                metadata: nodeToCreate.metadata,
              };
              return LayersActions.editLayerNodeSuccess({ node: resultNode });
            } else {
              const statusText = result.response.statusText;
              this.toastService.error('Something went wrong. Please try again later.');
              return LayersActions.editLayerNodeFailure({ error: statusText });
            }
          }),
          catchError((error) => {
            this.toastService.error('Something went wrong. Please try again later.');
            return of(LayersActions.editLayerNodeFailure({ error }));
          })
        );
      })
    )
  );

  bulkUpdateLayerNodesStyles$ = createEffect(() =>
    this.actions$.pipe(
      ofType(LayersActions.bulkUpdateLayerNodesStyles),
      withLatestFrom(this.layersFacade.activeForestId$, this.layersFacade.activeTreeId$, this.layersFacade.layers$),
      switchMap(([action, forestId, treeId, layers]) => {
        const stylesMap = action.stylesMap;
        const updatedNodes = layers
          .filter((layer) => !!layer.metadata?.styleReferenceId)
          .map((layer) => {
            const styleReferenceId = layer.metadata?.styleReferenceId;
            const newStyleId = stylesMap[styleReferenceId];
            return {
              ...layer,
              metadata: <LayerMetadata>{
                styleReferenceId: newStyleId,
              },
            };
          });

        if (updatedNodes.length === 0) {
          return of(LayersActions.bulkUpdateLayerNodesStylesSuccess({ layerNodes: [] }));
        }

        return this.organizerService.bulkUpdateNodes(updatedNodes, forestId, treeId).pipe(
          retryRequestWithIncrementalDelay(3, 300),
          map((result) => {
            if (result.response.ok) {
              return LayersActions.bulkUpdateLayerNodesStylesSuccess({ layerNodes: updatedNodes });
            } else {
              const statusText = result.response.statusText;
              this.toastService.error('Something went wrong. Please try again later.');
              return LayersActions.bulkUpdateLayerNodesStylesFailure({ error: statusText });
            }
          }),
          catchError((error) => {
            this.toastService.error('Something went wrong. Please try again later.');
            return of(LayersActions.bulkUpdateLayerNodesStylesFailure({ error }));
          })
        );
      })
    )
  );

  bulkUpdateLayerNodesStylesSuccess$ = createEffect(() =>
    this.actions$.pipe(
      ofType(LayersActions.bulkUpdateLayerNodesStylesSuccess),
      filter((action) => action.layerNodes.length > 0),
      map(() => LayersActions.loadLayerNodes())
    )
  );

  checkAndCreateLayersTreeSuccess$ = createEffect(() =>
    this.actions$.pipe(
      ofType(LayersActions.checkAndCreateLayersTreeSuccess, LayersActions.createLayerTreeSuccess),
      switchMap((action) => {
        return of(LayersActions.loadLayerNodes());
      })
    )
  );

  loadLayerNodes$ = createEffect(() =>
    this.actions$.pipe(
      ofType(LayersActions.loadLayerNodes),
      withLatestFrom(this.layersFacade.activeForestId$, this.layersFacade.activeTreeId$),
      switchMap(([_, forestId, treeId]) => {
        return this.organizerService.listNodes(forestId, treeId, false).pipe(
          retryRequestWithIncrementalDelay(3, 100),
          map((result) => {
            if (result.response.ok) {
              const resultNode: LayerNode[] = result.data.items.map((item) => {
                return {
                  forestId: item.forestId,
                  id: item.id,
                  nodeName: item.name ? item.name : item.id,
                  treeId: item.treeId,
                  deleted: item.deleted,
                  metadata: item.metadata,
                };
              });
              return LayersActions.loadLayerNodesSuccess({ layerNodes: resultNode });
            } else {
              const statusText = result.response.statusText;
              this.toastService.error('Something went wrong. Please try again later.');
              return LayersActions.loadLayerNodesFailure({ error: statusText });
            }
          }),
          catchError((error) => {
            this.toastService.error(this.translocoService.translate('layersDataAccess.loadLayersFailed'));
            return of(LayersActions.loadLayerNodesFailure({ error }));
          })
        );
      })
    )
  );

  deleteLayer$ = createEffect(() =>
    this.actions$.pipe(
      ofType(LayersActions.deleteLayer),
      withLatestFrom(
        this.layersFacade.activeForestId$,
        this.layersFacade.activeTreeId$,
        this.layersFacade.selectedLayerId$
      ),
      switchMap(([action, forestId, treeId, layerId]) => {
        return this.organizerService.deleteNode(forestId, treeId, layerId).pipe(
          map((result) => {
            if (result.response.ok) {
              const resultNode: LayerNode = <LayerNode>{
                forestId: result.data.forestId,
                treeId: result.data.treeId,
                id: result.data.id,
                nodeName: result.data.name,
              };
              return LayersActions.deleteLayerSuccess({ node: resultNode });
            } else {
              const statusText = result.response.statusText;
              this.toastService.error('Something went wrong. Please try again later.');
              return LayersActions.deleteLayerFailure({ error: statusText });
            }
          }),
          catchError((error) => {
            this.toastService.error('Something went wrong. Please try again later.');
            return of(LayersActions.deleteLayerFailure({ error }));
          })
        );
      })
    )
  );

  editStyleForLayer$ = createEffect(() =>
    this.actions$.pipe(
      ofType(LayersActions.setLayerStyle),
      withLatestFrom(this.layersFacade.activeForestId$, this.layersFacade.activeTreeId$),
      switchMap(([action, forestId, treeId]) => {
        const nodeToCreate: LayerNode = <LayerNode>{
          forestId: forestId,
          treeId: treeId,
          id: action.layerId,
          nodeName: action.layerName,
          metadata: <LayerMetadata>{
            styleReferenceId: action.styleId,
          },
        };
        return this.organizerService.editNode(nodeToCreate).pipe(
          map((result) => {
            if (result.response.ok) {
              const resultNode: LayerNode = {
                forestId: result.data.forestId,
                treeId: result.data.treeId,
                id: result.data.id,
                nodeName: result.data.name,
                metadata: nodeToCreate.metadata,
              };
              return LayersActions.setLayerStyleSuccess({
                layerId: resultNode.id,
                styleId: resultNode.metadata.styleReferenceId,
              });
            } else {
              const statusText = result.response.statusText;
              this.toastService.error('Something went wrong. Please try again later.');
              return LayersActions.setLayerStyleFailure({ error: statusText });
            }
          }),
          catchError((error) => {
            this.toastService.error('Something went wrong. Please try again later.');
            return of(LayersActions.setLayerStyleFailure({ error }));
          })
        );
      })
    )
  );

  initializeLayerTemplatesForest$ = createEffect(() =>
    this.actions$.pipe(
      ofType(LayersActions.initializeLayerTemplatesForest),
      withLatestFrom(this.customerApi.customerId$),
      map(([action, customerId]) => {
        const customerLayerTemplatesForestId = `${this.LAYER_TEMPLATES_FOREST_KEY}_${customerId}_${this.layersConfig.environmentType}`;
        return LayersActions.initializeLayerTemplatesForestSuccess({ forestId: customerLayerTemplatesForestId });
      })
    )
  );

  initializeLayerTemplatesForestSuccess$ = createEffect(() =>
    this.actions$.pipe(
      ofType(LayersActions.initializeLayerTemplatesForestSuccess),
      switchMap((action) => {
        return of(LayersActions.loadLayerTemplates({ forestId: action.forestId }));
      })
    )
  );

  loadLayerTemplates$ = createEffect(() =>
    this.actions$.pipe(
      ofType(LayersActions.loadLayerTemplates),
      switchMap((action) => {
        return this.organizerService.listTrees(action.forestId).pipe(
          map((result) => {
            if (result.response.ok) {
              const layerTemplates: LayerTemplate[] = result.data.items.map((item) => ({
                id: item.id,
                name: item.name,
                description: (item.metadata as LayerTemplateMetadata)?.description,
                industries: (item.metadata as LayerTemplateMetadata)?.industries,
                layers: undefined,
              }));
              return LayersActions.loadLayerTemplatesSuccess({ layerTemplates });
            } else {
              this.toastService.error('Something went wrong. Please try again later.');
              return LayersActions.loadLayerTemplatesFailure({
                error: result.response.statusText,
              });
            }
          }),
          catchError((error) => {
            this.toastService.error('Something went wrong. Please try again later.');
            return of(LayersActions.loadLayerTemplatesFailure({ error }));
          })
        );
      })
    )
  );

  createLayerTemplate$ = createEffect(() =>
    this.actions$.pipe(
      ofType(LayersActions.createLayerTemplate),
      withLatestFrom(this.layersFacade.layerTemplatesForestId$, this.customerApi.customerId$),
      mergeMap(([action, forestId, customerId]) => {
        const treeToCreate: LayerTemplateTreeToCreate = {
          forestId,
          treeName: action.layerTemplateToCreate.name,
          accountPolicyClaim: customerId,
          metadata: action.layerTemplateToCreate.metadata,
        };

        return this.organizerService.createTreeWithRetry(treeToCreate).pipe(
          switchMap((result) => {
            if (result.response.ok) {
              const resultData = result.data;
              const layerTemplate: LayerTemplate = {
                id: resultData.id,
                name: resultData.name,
                description: (resultData.metadata as LayerTemplateMetadata)?.description,
                industries: (resultData.metadata as LayerTemplateMetadata)?.industries,
                layers: undefined,
              };
              return [
                LayersActions.createLayerTemplateSuccess({ layerTemplate }),
                LayersActions.changeLayerTemplateLayerNodes({
                  layerTemplateId: resultData.id,
                  templateLayerNodesChanges: action.layerTemplateToCreate.layers,
                }),
              ];
            }
            this.toastService.error('Something went wrong. Please try again later.');
            return [LayersActions.createLayerTemplateFailure({ error: result.response.statusText })];
          }),
          catchError((error) => {
            this.toastService.error('Something went wrong. Please try again later.');
            return of(LayersActions.createLayerTemplateFailure({ error }));
          })
        );
      })
    )
  );

  updateLayerTemplate$ = createEffect(() =>
    this.actions$.pipe(
      ofType(LayersActions.updateLayerTemplate),
      withLatestFrom(this.layersFacade.layerTemplatesForestId$, this.customerApi.customerId$),
      switchMap(([action, forestId, customerId]) => {
        const treeToUpdate: LayerTemplateTreeToUpdate = {
          treeId: action.layerTemplateToUpdate.id,
          forestId,
          treeName: action.layerTemplateToUpdate.name,
          accountPolicyClaim: customerId,
          metadata: action.layerTemplateToUpdate.metadata,
        };

        return this.organizerService.updateTreeWithRetry(treeToUpdate).pipe(
          switchMap((result) => {
            if (result.response.ok) {
              const responseData = result.data;
              const layerTemplate: LayerTemplate = {
                id: responseData.id,
                name: responseData.name,
                description: (responseData.metadata as LayerTemplateMetadata)?.description,
                industries: (responseData.metadata as LayerTemplateMetadata)?.industries,
                layers: undefined,
              };
              return [
                LayersActions.updateLayerTemplateSuccess({ layerTemplate: layerTemplate }),
                LayersActions.changeLayerTemplateLayerNodes({
                  layerTemplateId: layerTemplate.id,
                  templateLayerNodesChanges: action.layerTemplateToUpdate.layers,
                }),
              ];
            }
            this.toastService.error('Something went wrong. Please try again later.');
            return [LayersActions.updateLayerTemplateFailure({ error: result.response.statusText })];
          }),
          catchError((error) => {
            this.toastService.error('Something went wrong. Please try again later.');
            return of(LayersActions.updateLayerTemplateFailure({ error }));
          })
        );
      })
    )
  );

  changeLayerTemplateLayerNodes$ = createEffect(() =>
    this.actions$.pipe(
      ofType(LayersActions.changeLayerTemplateLayerNodes),
      withLatestFrom(this.layersFacade.layerTemplatesForestId$),
      switchMap(([action, forestId]) => {
        const layerNodes: LayerNode[] = action.templateLayerNodesChanges.map((node) => {
          const layerNode: LayerNode = {
            id: node.id,
            forestId: forestId,
            treeId: action.layerTemplateId,
            nodeName: node.nodeName,
            metadata: node.metadata,
          };

          if ('deleted' in node) {
            layerNode.deleted = node.deleted;
          }

          return layerNode;
        });

        return this.organizerService.bulkUpdateNodes(layerNodes, forestId, action.layerTemplateId).pipe(
          retryRequestWithIncrementalDelay(3, 300),
          map((result) => {
            if (result.response.ok) {
              const layerNodes: LayerNode[] = this.mapNodesResponseIntoLayerNodes(result.data.nodes);

              return LayersActions.changeLayerTemplateLayerNodesSuccess({
                layerTemplateId: action.layerTemplateId,
                layerNodes,
              });
            } else {
              const statusText = result.response.statusText;
              this.toastService.error('Something went wrong. Please try again later.');
              return LayersActions.changeLayerTemplateLayerNodesFailure({ error: statusText });
            }
          }),
          catchError((error) => {
            this.toastService.error('Something went wrong. Please try again later.');
            return of(LayersActions.changeLayerTemplateLayerNodesFailure({ error }));
          })
        );
      })
    )
  );

  loadLayerTemplateLayerNodes$ = createEffect(() =>
    this.actions$.pipe(
      ofType(LayersActions.loadLayerTemplateLayerNodes),
      withLatestFrom(this.layersFacade.layerTemplatesForestId$),
      switchMap(([action, forestId]) => {
        return this.organizerService.listNodes(forestId, action.layerTemplateId, false).pipe(
          retryRequestWithIncrementalDelay(3, 100),
          map((result) => {
            if (result.response.ok) {
              const layerNodes: LayerNode[] = this.mapNodesResponseIntoLayerNodes(result.data.items);

              return LayersActions.loadLayerTemplateLayerNodesSuccess({
                layerTemplateId: action.layerTemplateId,
                layerNodes,
              });
            } else {
              const statusText = result.response.statusText;
              this.toastService.error('Something went wrong. Please try again later.');
              return LayersActions.loadLayerTemplateLayerNodesFailure({ error: statusText });
            }
          }),
          catchError((error) => {
            this.toastService.error('Something went wrong. Please try again later.');
            return of(LayersActions.loadLayerTemplateLayerNodesFailure({ error }));
          })
        );
      })
    )
  );

  deleteLayerTemplate$ = createEffect(() =>
    this.actions$.pipe(
      ofType(LayersActions.deleteLayerTemplate),
      withLatestFrom(this.layersFacade.layerTemplatesForestId$),
      switchMap(([action, layerTemplateForestId]) => {
        return this.organizerService.deleteTree(layerTemplateForestId, action.layerTemplateId).pipe(
          map((result) => {
            if (result.response.ok) {
              const deletedLayerTemplateId = result.data.id;

              return LayersActions.deleteLayerTemplateSuccess({ deletedLayerTemplateId });
            } else {
              this.toastService.error('Something went wrong. Please try again later.');
              return LayersActions.deleteLayerTemplateFailure({
                error: result.response.statusText,
              });
            }
          }),
          catchError((error) => {
            this.toastService.error('Something went wrong. Please try again later.');
            return of(LayersActions.deleteLayerTemplateFailure({ error }));
          })
        );
      })
    )
  );

  importLayersFromLayerTemplate$ = createEffect(() =>
    this.actions$.pipe(
      ofType(LayersActions.importLayersFromLayerTemplate),
      withLatestFrom(this.layersFacade.activeForestId$, this.layersFacade.activeTreeId$),
      switchMap(([action, forestId, treeId]) => {
        const layersToImport: LayerNode[] = action.layersToImport.map((layer) => {
          return {
            id: undefined,
            forestId: forestId,
            treeId,
            nodeName: layer.name,
            metadata: layer.metadata,
          };
        });

        return this.organizerService.bulkUpdateNodes(layersToImport, forestId, treeId).pipe(
          retryRequestWithIncrementalDelay(3, 300),
          map((result) => {
            if (result.response.ok) {
              const layerNodes: LayerNode[] = this.mapNodesResponseIntoLayerNodes(result.data.nodes);

              return LayersActions.importLayersFromLayerTemplateSuccess({ importedLayers: layerNodes });
            } else {
              const statusText = result.response.statusText;
              this.toastService.error('Something went wrong. Please try again later.');
              return LayersActions.importLayersFromLayerTemplateFailure({ error: statusText });
            }
          }),
          catchError((error) => {
            this.toastService.error('Something went wrong. Please try again later.');
            return of(LayersActions.importLayersFromLayerTemplateFailure({ error }));
          })
        );
      })
    )
  );

  importLayersFromLayerTemplateSuccess$ = createEffect(() =>
    this.actions$.pipe(
      ofType(LayersActions.importLayersFromLayerTemplateSuccess),
      map((_) => LayersActions.loadLayerNodes())
    )
  );

  private mapNodesResponseIntoLayerNodes(nodesResponse: NodeResponse[]): LayerNode[] {
    return nodesResponse.map((item) => {
      const layerNode: LayerNode = {
        id: item.id,
        forestId: item.forestId,
        treeId: item.treeId,
        nodeName: item.name ? item.name : item.id,
        metadata: item.metadata,
        deleted: item.deleted,
      };
      return layerNode;
    });
  }
}
