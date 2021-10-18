import { Inject, Injectable } from '@angular/core';
import { createEffect, Actions, ofType } from '@ngrx/effects';
import { fetch } from '@nrwl/angular';
import * as LayersActions from './layers.actions';
import { LayersConfig } from '../config/layersConfig';
import { LayersOrganizerService } from '../services/layers-organizer.service';
import { LayersFacade } from './layers.facade';
import { catchError, map, switchMap, withLatestFrom } from 'rxjs/operators';
import { of } from 'rxjs';
import { LayerTreeToCreate } from '../models/layerTreeToCreate';
import { LayersStateService } from '../application-services/layers-state.service';
import { LayerNode, LayerMetadata } from '../models/layerNode';
import { LogsFacade } from '@hcworkspace/logger';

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
    @Inject(LayersConfig) private layersConfig: LayersConfig
  ) { }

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
          console.error('Error', error);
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
          console.error('Error', error);
          return LayersActions.initializeEstimateTreeFailure({ error });
        },
      })
    )
  );

  initializeEstimateTreeSuccess$ = createEffect(() =>
    this.actions$.pipe(
      ofType(LayersActions.initializeEstimateTreeSuccess),
      withLatestFrom(this.layersFacade.activeForestId$),
      fetch({
        run: (action, forestId) => {
          return LayersActions.checkAndCreateLayersTree({ forestId: forestId, treeId: action.treeId });
        },
        onError: (action, error) => {
          console.error('Error', error);
          return LayersActions.initializeEstimateTreeFailure({ error });
        },
      })
    )
  );

  checkAndCreateLayersTree$ = createEffect(() =>
    this.actions$.pipe(
      ofType(LayersActions.checkAndCreateLayersTree),
      withLatestFrom(this.stateService.customerId$),
      fetch({
        run: (action, customeId) => {
          return this.organizerService.getTree(action.forestId, action.treeId)
            .pipe(
              map((result) => {
                if (result?.data?.forestId !== null && result?.data?.forestId === action.forestId) {
                  return LayersActions.checkAndCreateLayersTreeSuccess({
                    treeDetail: result.data
                  });
                }
                return LayersActions.createLayerTree({
                  forestId: action.forestId,
                  treeId: action.treeId,
                  customerId: customeId
                });
              }),
              catchError((error) => {
                if (error.response.status === 404) {
                  return of(LayersActions.createLayerTree({
                    forestId: action.forestId,
                    treeId: action.treeId,
                    customerId: customeId
                  }));
                }
                return of(
                  LayersActions.checkAndCreateLayersTreeFailure({
                    error,
                  })
                )
              })
            );
        },
        onError: (action, error) => {
          console.error('Error', error);
          return LayersActions.initializeLayersForestFailure({ error });
        },
      })
    )
  );

  createLayerTree$ = createEffect(() =>
    this.actions$.pipe(
      ofType(LayersActions.createLayerTree),
      fetch({
        run: (action) => {
          const treeToCreate: LayerTreeToCreate = {
            forestId: action.forestId,
            id: action.treeId,
            treeName: `${this.LAYERS_TREE_KEY}_${action.treeId}`,
            accountPolicyClaim: action.customerId,
          };

          return this.organizerService.createTreeWithRetry(treeToCreate)
            .pipe(
              map((result) => {
                if (result?.data?.forestId !== null && result?.data?.forestId === action.forestId) {
                  return LayersActions.createLayerTreeSuccess({
                    treeDetail: result.data
                  });
                }
              }),
              catchError((error) =>
                of(
                  LayersActions.createLayerTreeFailure({
                    error,
                  })
                ))
            );
        },
        onError: (action, error) => {
          this.logsFacade.saveLog(`${error.message}`, 'error');
          return LayersActions.initializeLayersForestFailure({ error });
        },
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
            styleReferenceId: action.styleId
          }
        };

        return this.organizerService.createNode(nodeToCreate).pipe(
          map((result) => {
            if (result.response.ok) {
              const resultNode: LayerNode = <LayerNode>{
                forestId: result.data.forestId,
                treeId: result.data.treeId,
                id: result.data.id,
                nodeName: result.data.name,
                metadata: nodeToCreate.metadata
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

  loadLayerNodes$ = createEffect(() =>
    this.actions$.pipe(
      ofType(LayersActions.loadLayerNodes, LayersActions.checkAndCreateLayersTreeSuccess),
      withLatestFrom(this.layersFacade.activeForestId$, this.layersFacade.activeTreeId$),
      switchMap(([action, forestId, treeId]) => {

        return this.organizerService.listNodes(forestId, treeId, false).pipe(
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
                    metadata: item.metadata
                  }
              )
              return LayersActions.loadLayerNodesSuccess({ layerNodes: resultNode });
            } else {
              const statusText = result.response.statusText;
              this.logsFacade.saveLog(`${statusText} - ${result.response.status}`);
              return LayersActions.loadLayerNodesFailure({ error: statusText });
            }
          }),
          catchError((error) => {
            this.logsFacade.saveLog(`${error.message}`, 'error');
            return of(LayersActions.loadLayerNodesFailure({ error }));
          })
        );
      })
    )
  );
}
