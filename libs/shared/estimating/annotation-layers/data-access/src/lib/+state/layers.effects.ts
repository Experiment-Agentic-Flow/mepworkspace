import { Inject, Injectable } from '@angular/core';
import { LogsFacade } from '@hcworkspace/shared/legacy/logger';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast/util';
import { retryRequestWithIncrementalDelay } from '@hcworkspace/shared/utilities/retry-strategy';
import { TranslocoService } from '@ngneat/transloco';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { fetch } from '@nrwl/angular';
import { of } from 'rxjs';
import { catchError, map, switchMap, withLatestFrom } from 'rxjs/operators';
import { LayersStateService } from '../application-services/layers-state.service';
import { LayersConfig } from '../config/layersConfig';
import { LayerMetadata, LayerNode } from '../models/layerNode';
import { LayerTreeToCreate } from '../models/layerTreeToCreate';
import { LayersOrganizerService } from '../services/layers-organizer.service';
import * as LayersActions from './layers.actions';
import { LayersFacade } from './layers.facade';

@Injectable()
export class LayersEffects {
  LAYERS_FOREST_KEY = 'MepLayersCustomerForest';
  LAYERS_TREE_KEY = 'LayersTree';

  constructor(
    private actions$: Actions<LayersActions.layersActionsUnion>,
    private organizerService: LayersOrganizerService,
    private layersFacade: LayersFacade,
    private stateService: LayersStateService,
    private logsFacade: LogsFacade,
    private toastService: MepToastService,
    private translocoService: TranslocoService,
    @Inject(LayersConfig) private layersConfig: LayersConfig
  ) {}

  initializeLayersForest$ = createEffect(() =>
    this.actions$.pipe(
      ofType(LayersActions.initializeLayersForest),
      withLatestFrom(this.stateService.customerId$),
      fetch({
        run: (action, customerId) => {
          const customerLayersForestId = `${this.LAYERS_FOREST_KEY}_${customerId}_${this.layersConfig.environmentType}`;
          return LayersActions.initializeLayersForestSuccess({ forestId: customerLayersForestId });
        },
        onError: (action, error) => {
          this.logsFacade.saveLog(`${error.message}`, 'error');
          return LayersActions.initializeLayersForestFailure({ error });
        },
      })
    )
  );

  initializeEstimateTree$ = createEffect(() =>
    this.actions$.pipe(
      ofType(LayersActions.initializeEstimateTree),
      withLatestFrom(this.stateService.estimateId$),
      fetch({
        run: (action, estimateId) => {
          const estimateTreeId = `${this.LAYERS_TREE_KEY}_${estimateId}`;
          return LayersActions.initializeEstimateTreeSuccess({ treeId: estimateTreeId });
        },
        onError: (action, error) => {
          this.logsFacade.saveLog(`${error.message}`, 'error');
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
      withLatestFrom(this.stateService.customerId$),
      switchMap(([action, customeId]) => {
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
              customerId: customeId,
            });
          }),
          catchError((error) => {
            if (error.response?.status === 404) {
              return of(
                LayersActions.createLayerTree({
                  forestId: action.forestId,
                  treeId: action.treeId,
                  customerId: customeId,
                })
              );
            }
            this.logsFacade.saveLog(`${error.message}`, 'error');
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
          treeName: `${this.LAYERS_TREE_KEY}_${action.treeId}`,
          accountPolicyClaim: action.customerId,
        };

        return this.organizerService.createTreeWithRetry(treeToCreate).pipe(
          map((result) => {
            if (result.response.ok) {
              return LayersActions.createLayerTreeSuccess({
                treeDetail: result.data,
              });
            }
            return LayersActions.createLayerTreeFailure({ error: result.response.statusText });
          }),
          catchError((error) => of(LayersActions.createLayerTreeFailure({ error })))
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
              const resultNode: LayerNode = <LayerNode>{
                forestId: result.data.forestId,
                treeId: result.data.treeId,
                id: result.data.id,
                nodeName: result.data.name,
                metadata: nodeToCreate.metadata,
              };

              resultNode.deleted = result.data.deleted !== undefined ? result.data.deleted : false;

              return LayersActions.addLayerNodeSuccess({ node: resultNode });
            } else {
              const statusText = result.response.statusText;
              this.logsFacade.saveLog(`${statusText} - ${result.response.status}`);
              return LayersActions.addLayerNodeFailure({ error: statusText });
            }
          }),
          catchError((error) => {
            this.logsFacade.saveLog(`${error.message}`, 'error');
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
              const resultNode: LayerNode = <LayerNode>{
                forestId: result.data.forestId,
                treeId: result.data.treeId,
                id: result.data.id,
                nodeName: result.data.name,
                metadata: nodeToCreate.metadata,
              };
              return LayersActions.editLayerNodeSuccess({ node: resultNode });
            } else {
              const statusText = result.response.statusText;
              this.logsFacade.saveLog(`${statusText} - ${result.response.status}`);
              return LayersActions.editLayerNodeFailure({ error: statusText });
            }
          }),
          catchError((error) => {
            this.logsFacade.saveLog(`${error.message}`, 'error');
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
          .filter((layer) => layer.id !== 'default' || !layer.metadata?.styleReferenceId)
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

        return this.organizerService.bulkUpdateNodes(updatedNodes, forestId, treeId).pipe(
          retryRequestWithIncrementalDelay(3, 300),
          map((result) => {
            if (result.response.ok) {
              return LayersActions.bulkUpdateLayerNodesStylesSuccess({ layerNodes: updatedNodes });
            } else {
              const statusText = result.response.statusText;
              this.logsFacade.saveLog(`${statusText} - ${result.response.status}`);
              return LayersActions.bulkUpdateLayerNodesStylesFailure({ error: statusText });
            }
          }),
          catchError((error) => {
            this.logsFacade.saveLog(`${error.message}`, 'error');
            return of(LayersActions.bulkUpdateLayerNodesStylesFailure({ error }));
          })
        );
      })
    )
  );

  bulkUpdateLayerNodesStylesSuccess$ = createEffect(() =>
    this.actions$.pipe(
      ofType(LayersActions.bulkUpdateLayerNodesStylesSuccess),
      map((_) => LayersActions.loadLayerNodes())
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
        return this.organizerService.listNodes(forestId, treeId, true).pipe(
          retryRequestWithIncrementalDelay(3, 100),
          map((result) => {
            if (result.response.ok) {
              const resultNode = result.data.items.map(
                (item) =>
                  <LayerNode>{
                    forestId: item.forestId,
                    id: item.id,
                    nodeName: item.name,
                    treeId: item.treeId,
                    deleted: item.deleted,
                    metadata: item.metadata,
                  }
              );
              return LayersActions.loadLayerNodesSuccess({ layerNodes: resultNode });
            } else {
              const statusText = result.response.statusText;
              this.logsFacade.saveLog(`${statusText} - ${result.response.status}`);
              return LayersActions.loadLayerNodesFailure({ error: statusText });
            }
          }),
          catchError((error) => {
            this.logsFacade.saveLog(`${error.message}`, 'error');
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
              this.logsFacade.saveLog(`${statusText} - ${result.response.status}`);
              return LayersActions.deleteLayerFailure({ error: statusText });
            }
          }),
          catchError((error) => {
            this.logsFacade.saveLog(`${error.message}`, 'error');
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
              const resultNode: LayerNode = <LayerNode>{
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
              this.logsFacade.saveLog(`${statusText} - ${result.response.status}`);
              return LayersActions.setLayerStyleFailure({ error: statusText });
            }
          }),
          catchError((error) => {
            this.logsFacade.saveLog(`${error.message}`, 'error');
            return of(LayersActions.setLayerStyleFailure({ error }));
          })
        );
      })
    )
  );
}
