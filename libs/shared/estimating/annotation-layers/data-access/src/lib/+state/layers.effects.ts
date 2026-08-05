import { Injectable } from '@angular/core';
import {
  CreateLayerTemplateRequest,
  PatchLayerTemplateRequest,
} from '@hcworkspace/shared/estimating/annotation-layers/model';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
import { TranslocoService } from '@jsverse/transloco';
import { Actions, OnInitEffects, createEffect, ofType } from '@ngrx/effects';
import { Action } from '@ngrx/store';
import { forkJoin, of } from 'rxjs';
import { catchError, map, mergeMap, switchMap, withLatestFrom } from 'rxjs/operators';
import { AnnotationLayersTemplatesService } from '../services/annotation-layers-templates.service';
import { AnnotationLayersService } from '../services/annotation-layers.service';
import * as LayersActions from './layers.actions';
import { LayersFacade } from './layers.facade';

@Injectable()
export class LayersEffects implements OnInitEffects {
  constructor(
    private actions$: Actions<LayersActions.layersActionsUnion>,
    private annotationLayersService: AnnotationLayersService,
    private annotationLayersTemplateService: AnnotationLayersTemplatesService,
    private layersFacade: LayersFacade,
    private toastService: MepToastService,
    private translocoService: TranslocoService,
    private estimatesApi: EstimatesApi
  ) {}

  ngrxOnInitEffects(): Action {
    return { type: LayersActions.layersEffectsInit.type };
  }

  createLayer$ = createEffect(() =>
    this.actions$.pipe(
      ofType(LayersActions.createLayer),
      withLatestFrom(this.estimatesApi.selectedEstimateId$),
      switchMap(([action, estimateId]) => {
        return this.annotationLayersService
          .create({ name: action.layerName, estimateId, styleId: action.styleId })
          .pipe(
            map((layer) => LayersActions.createLayerSuccess({ layer })),
            catchError((error) => {
              this.toastService.error('Something went wrong. Please try again later.');
              return of(LayersActions.createLayerFailure({ error }));
            })
          );
      })
    )
  );

  editLayer$ = createEffect(() =>
    this.actions$.pipe(
      ofType(LayersActions.patchLayer),
      withLatestFrom(this.estimatesApi.selectedEstimateId$),
      switchMap(([action, estimateId]) => {
        return this.annotationLayersService
          .patch(action.layerId, estimateId, {
            name: action.layerName,
            // explicit null to reset styleId value per RFC 7396 - JSON Merge Patch
            styleId: action.styleId || null,
          })
          .pipe(
            map((layer) => LayersActions.patchLayerSuccess({ layer })),
            catchError((error) => {
              this.toastService.error('Something went wrong. Please try again later.');
              return of(LayersActions.patchLayerFailure({ error }));
            })
          );
      })
    )
  );

  bulkUpdateLayerStyles$ = createEffect(() =>
    this.actions$.pipe(
      ofType(LayersActions.bulkUpdateLayerStyles),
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
          return of(LayersActions.bulkUpdateLayerStylesSuccess({ layers: [] }));
        }

        return forkJoin(updates).pipe(
          map((updatedLayers) => LayersActions.bulkUpdateLayerStylesSuccess({ layers: updatedLayers })),
          catchError((error) => {
            this.toastService.error('Something went wrong. Please try again later.');
            return of(LayersActions.bulkUpdateLayerStylesFailure({ error }));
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

  loadLayerTemplates$ = createEffect(() =>
    this.actions$.pipe(
      ofType(LayersActions.loadLayerTemplates),
      switchMap(() => {
        return this.annotationLayersTemplateService.getLayersTemplates().pipe(
          map((layerTemplates) => LayersActions.loadLayerTemplatesSuccess({ layerTemplates })),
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
      mergeMap((action) => {
        const layerTemplateRequest: CreateLayerTemplateRequest = {
          name: action.layerTemplateToCreate.name,
          description: action.layerTemplateToCreate.metadata.description,
          industries: action.layerTemplateToCreate.metadata.industries,
          layers: action.layerTemplateToCreate.layers.map((layer) => ({
            name: layer.name,
            styleId: layer.metadata.styleReferenceId,
          })),
        };

        return this.annotationLayersTemplateService.create(layerTemplateRequest).pipe(
          map((layerTemplate) => LayersActions.createLayerTemplateSuccess({ layerTemplate })),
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
      switchMap((action) => {
        const patchRequest: PatchLayerTemplateRequest = {
          name: action.layerTemplateToUpdate.name,
          description: action.layerTemplateToUpdate.metadata.description,
          industries: action.layerTemplateToUpdate.metadata.industries,
          layers: action.layerTemplateToUpdate.layers.map((layer) => ({
            id: layer.id,
            name: layer.name,
            styleId: layer.metadata?.styleReferenceId || null,
            deleted: 'deleted' in layer ? layer.deleted : null,
          })),
        };

        return this.annotationLayersTemplateService.patch(action.layerTemplateToUpdate.id, patchRequest).pipe(
          map((layerTemplate) => LayersActions.updateLayerTemplateSuccess({ layerTemplate })),
          catchError((error) => {
            this.toastService.error('Something went wrong. Please try again later.');
            return of(LayersActions.updateLayerTemplateFailure({ error }));
          })
        );
      })
    )
  );

  loadLayersForLayerTemplate$ = createEffect(() =>
    this.actions$.pipe(
      ofType(LayersActions.loadLayersForLayerTemplate),
      switchMap((action) => {
        return this.annotationLayersTemplateService.getLayersForLayerTemplate(action.layerTemplateId).pipe(
          map((layers) => {
            return LayersActions.loadLayersForLayerTemplateSuccess({
              layerTemplateId: action.layerTemplateId,
              layers: layers,
            });
          }),
          catchError((error) => {
            this.toastService.error('Something went wrong. Please try again later.');
            return of(LayersActions.loadLayersForLayerTemplateFailure({ error }));
          })
        );
      })
    )
  );

  deleteLayerTemplate$ = createEffect(() =>
    this.actions$.pipe(
      ofType(LayersActions.deleteLayerTemplate),
      switchMap((action) => {
        return this.annotationLayersTemplateService.delete(action.layerTemplateId).pipe(
          map(() => {
            return LayersActions.deleteLayerTemplateSuccess({ deletedLayerTemplateId: action.layerTemplateId });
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
}
