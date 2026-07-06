import { Inject, Injectable } from '@angular/core';
import {
  LayerNode,
  LayerTemplate,
  LayerTemplateMetadata,
  LayerTemplateTreeToCreate,
  LayerTemplateTreeToUpdate,
} from '@hcworkspace/shared/estimating/annotation-layers/model';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';
import { CustomerApi } from '@hcworkspace/shared/platform/mep-license/api';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
import { retryRequestWithIncrementalDelay } from '@hcworkspace/shared/utilities/retry-strategy';
import { TranslocoService } from '@jsverse/transloco';
import { Actions, OnInitEffects, createEffect, ofType } from '@ngrx/effects';
import { Action } from '@ngrx/store';
import { forkJoin, of } from 'rxjs';
import { catchError, filter, map, mergeMap, switchMap, withLatestFrom } from 'rxjs/operators';
import { NodeResponse } from 'trimble-connect-sdk';
import { LayersConfig } from '../config/layersConfig';
import { AnnotationLayersService } from '../services/annotation-layers.service';
import { LayersOrganizerService } from '../services/layers-organizer.service';
import * as LayersActions from './layers.actions';
import { LayersFacade } from './layers.facade';

@Injectable()
export class LayersEffects implements OnInitEffects {
  LAYER_TEMPLATES_FOREST_KEY = 'MepLayerTemplatesCustomerForest';

  constructor(
    private actions$: Actions<LayersActions.layersActionsUnion>,
    private annotationLayersService: AnnotationLayersService,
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

  createLayer$ = createEffect(() =>
    this.actions$.pipe(
      ofType(LayersActions.addLayerNode),
      withLatestFrom(this.estimatesApi.selectedEstimateId$),
      switchMap(([action, estimateId]) => {
        return this.annotationLayersService
          .create({ name: action.layerName, estimateId, styleId: action.styleId })
          .pipe(
            map((layer) => LayersActions.addLayerNodeSuccess({ layer })),
            catchError((error) => {
              this.toastService.error('Something went wrong. Please try again later.');
              return of(LayersActions.addLayerNodeFailure({ error }));
            })
          );
      })
    )
  );

  editLayer$ = createEffect(() =>
    this.actions$.pipe(
      ofType(LayersActions.editLayerNode),
      withLatestFrom(this.estimatesApi.selectedEstimateId$),
      switchMap(([action, estimateId]) => {
        return this.annotationLayersService
          .patch(action.layerId, estimateId, {
            name: action.layerName,
            // explicit null to reset styleId value per RFC 7396 - JSON Merge Patch
            styleId: action.styleId || null,
          })
          .pipe(
            map((layer) => LayersActions.editLayerNodeSuccess({ layer })),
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
      withLatestFrom(this.layersFacade.layers$, this.estimatesApi.selectedEstimateId$),
      switchMap(([action, layers, estimateId]) => {
        const stylesMap = action.stylesMap;
        const updates = layers
          .filter((layer) => !!layer.styleId && stylesMap[layer.styleId])
          .map((layer) =>
            // TODO: Consider a batch endpoint
            this.annotationLayersService.patch(layer.id, estimateId, { styleId: stylesMap[layer.styleId] })
          );

        if (updates.length < 1) {
          return of(LayersActions.bulkUpdateLayerNodesStylesSuccess({ layers: [] }));
        }

        return forkJoin(updates).pipe(
          map((updatedLayers) => LayersActions.bulkUpdateLayerNodesStylesSuccess({ layers: updatedLayers })),
          catchError((error) => {
            this.toastService.error('Something went wrong. Please try again later.');
            return of(LayersActions.bulkUpdateLayerNodesStylesFailure({ error }));
          })
        );
      })
    )
  );

  loadLayers$ = createEffect(() =>
    this.actions$.pipe(
      ofType(LayersActions.loadLayerNodes),
      switchMap(() => {
        return this.annotationLayersService.getByEstimateId(this.estimatesApi.selectedEstimateId()).pipe(
          map((layers) => LayersActions.loadLayerNodesSuccess({ layers })),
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
      switchMap(() => {
        const layerId = this.layersFacade.selectedLayerId();
        return this.annotationLayersService.delete(layerId, this.estimatesApi.selectedEstimateId()).pipe(
          map(() => LayersActions.deleteLayerSuccess({ layerId })),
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
      switchMap((action) => {
        return this.annotationLayersService
          .patch(action.layerId, this.estimatesApi.selectedEstimateId(), { styleId: action.styleId })
          .pipe(
            map((layer) => LayersActions.setLayerStyleSuccess({ layerId: layer.id, styleId: layer.styleId })),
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
      withLatestFrom(this.estimatesApi.selectedEstimateId$),
      switchMap(([action, estimateId]) => {
        const creates = action.layersToImport.map((layer) => {
          // TODO: Consider a batch endpoint
          return this.annotationLayersService.create({
            name: layer.name,
            estimateId,
            styleId: layer.metadata?.styleReferenceId,
          });
        });

        return forkJoin(creates).pipe(
          map((importedLayers) => LayersActions.importLayersFromLayerTemplateSuccess({ importedLayers })),
          catchError((error) => {
            this.toastService.error('Something went wrong. Please try again later.');
            return of(LayersActions.importLayersFromLayerTemplateFailure({ error }));
          })
        );
      })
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
