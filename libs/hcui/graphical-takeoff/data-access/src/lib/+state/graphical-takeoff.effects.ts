import { Injectable } from '@angular/core';
import { createEffect, Actions, ofType } from '@ngrx/effects';
import { fetch } from '@nrwl/angular';

import * as fromGraphicalTakeoff from './graphical-takeoff.reducer';
import * as GraphicalTakeoffActions from './graphical-takeoff.actions';

import {
  EstimateLineItemService,
  EstimateTakeoffFacade,
  RequestOptions,
} from '@hcworkspace/hcui/estimate-takeoff/data-access';
import {
  AnnotationGroup,
  AnnotationsFacade,
  AnnotationsService,
  Annotation,
} from '@hcworkspace/shared/annotations/data-access';

import { audit, concatMap, map, mapTo, retry, switchMap, take } from 'rxjs/operators';
import { catchError, filter, tap } from 'node_modules/rxjs/operators';
import { ToastService } from '@hcworkspace/utils-common';
import { TranslocoService } from '@ngneat/transloco';
import { combineLatest, concat, forkJoin, of, race, throwError } from 'rxjs';
import { TakeoffFacade } from '@hcworkspace/hcui/old-takeoff/data-access';
import { ToolsService } from '@hcworkspace/canvas';

@Injectable()
export class GraphicalTakeoffEffects {
  constructor(
    private actions$: Actions,
    private estimateTakeoffFacade: EstimateTakeoffFacade,
    private annotationsFacade: AnnotationsFacade,
    private annotationsService: AnnotationsService,
    private estimateLineItemService: EstimateLineItemService,
    private toastService: ToastService,
    private translocoService: TranslocoService,
    private takeoffFacade: TakeoffFacade,
    private toolsService: ToolsService
  ) {}

  saveAnnotations$ = createEffect(() =>
    this.actions$.pipe(
      ofType(GraphicalTakeoffActions.saveAnnotations),
      switchMap((action) => {
        const { isLineItemError$, isLineItemCreated$ } = this.estimateTakeoffFacade;

        const lineItemCreated$ = race([
          isLineItemError$.pipe(
            filter((isError) => !!isError),
            mapTo(false)
          ),
          isLineItemCreated$.pipe(filter((isCreated) => !!isCreated)),
        ]).pipe(take(1));

        const saveAnnotation$ = this.annotationsFacade.currentAnnotation$.pipe(
          take(1),
          filter((currentAnnotation) => currentAnnotation.annotations.length > 0),
          switchMap((item) =>
            this.annotationsService.saveAnnotationGroup(item).pipe(
              tap((x) => {
                this.annotationsFacade.persistAnnotation(item);
              }),
              mapTo(true)
            )
          ),
          catchError((error) => {
            this.toastService.error(this.translocoService.translate('graphicalTakeoff.takeoff.saveAnnotationsFailed'));
            return throwError(error);
          })
        );

        const result = lineItemCreated$.pipe(
          concatMap((isLineItemCreateSuccess) => (isLineItemCreateSuccess ? saveAnnotation$ : throwError('line item creation failed'))),
          map((val) => GraphicalTakeoffActions.saveAnnotationsSuccess({ data: val })),
          catchError((x) => {
            this.toastService.error(this.translocoService.translate('graphicalTakeoff.takeoff.failedTakeoff'));
            return of(GraphicalTakeoffActions.saveAnnotationsFailure({ error: null }));
          })
        );

        return result;
      })
    )
  );

  updateAnnotationsAndItemsForScaleChange$ = createEffect(() =>
    this.actions$.pipe(
      ofType(GraphicalTakeoffActions.updateScale),
      switchMap((action) => {
        const drawingId = action.drawingId;
        const scaleMultiplierRatio = action.scaleMultiplierRatio;
        const inputs$ = of({ drawingId, scaleMultiplierRatio });

        const updateAnnotation$ = inputs$.pipe(
          take(1),
          switchMap(({ drawingId, scaleMultiplierRatio }) =>
            this.annotationsService.updateAnnotationsOnScaleChange(drawingId, scaleMultiplierRatio).pipe(
              catchError((error) => {
                this.toastService.error(
                  this.translocoService.translate('graphicalTakeoff.takeoff.failedScaleChangeLengthUpdateOnAnnotations')
                );
                return throwError(error);
              })
            )
          ),
          retry(3)
        );

        const updateEstimateLineItem$ = inputs$.pipe(
          take(1),
          switchMap(({ drawingId, scaleMultiplierRatio }) =>
            this.estimateLineItemService.updateEstimateItemsOnScaleChange(drawingId, scaleMultiplierRatio).pipe(
              catchError((error) => {
                this.toastService.error(
                  this.translocoService.translate(
                    'graphicalTakeoff.takeoff.failedScaleChangeQuantityUpdateOnEstimateItems'
                  )
                );
                return throwError(error);
              })
            )
          ),
          retry(3)
        );

        return forkJoin([concat(updateAnnotation$, updateEstimateLineItem$)]).pipe(
          switchMap((val, index) => {
            return of(GraphicalTakeoffActions.updateScaleSuccess({ drawingId: action.drawingId }));
          }),
          catchError((x) => {
            this.toastService.error(this.translocoService.translate('graphicalTakeoff.takeoff.failedTakeoff'));
            return of(GraphicalTakeoffActions.updateScaleFailure({ message: null }));
          })
        );
      })
    )
  );

  updateScaleSuccess$ = createEffect(() =>
    this.actions$.pipe(
      ofType(GraphicalTakeoffActions.updateScaleSuccess),
      switchMap((action) => {
        this.annotationsFacade.loadAnnotationsForDrawing(action.drawingId);
        this.estimateLineItemService.reloadItems();
        return of(GraphicalTakeoffActions.auditTrailAndAnnotationsRefreshed());
      })
    )
  );

  updateAnnotationGroup$ = createEffect(() =>
    this.actions$.pipe(
      ofType(GraphicalTakeoffActions.updateAnnotationGroup),
      switchMap((action) => {
        const { isLineItemQuantityUpdated$, isLineItemError$ } = this.estimateTakeoffFacade;
        const { isAnnotationGroupUpdated$, isAnnotationGroupError$ } = this.annotationsFacade;

        this.estimateTakeoffFacade.updateLineItemQuantity(action.annotationGroup.estimateLineItemId, action.quantity);

        const estimateLineItemErrorOrSuccess$ = combineLatest([isLineItemError$, isLineItemQuantityUpdated$]).pipe(
          filter(([error, success]) => error || success),
          take(1),
          map(([error, success]) => {
            if (error) {
              throw new Error('Estimate line item update failed');
            } else {
              this.annotationsFacade.updateAnnotationGroup(action.annotationGroup);
              return true;
            }
          })
        );

        const annotationGroupErrorOrSuccess$ = combineLatest([isAnnotationGroupError$, isAnnotationGroupUpdated$]).pipe(
          filter(([error, success]) => error || success),
          take(1),
          tap(([error, success]) => {
            if (error) {
              throw new Error('Annotation update failed');
            } else {
              return true;
            }
          })
        );

        //wait for isEstimateItemQuantityUpdated to complete, then isAnnotationGroupUpdated to complete and then emit the final value from the last observable i.e 'true'.
        return forkJoin([concat(estimateLineItemErrorOrSuccess$, annotationGroupErrorOrSuccess$)]).pipe(
          take(1),
          switchMap((val, index) => {
            this.toastService.success(this.translocoService.translate('graphicalTakeoff.takeoff.updateTakeoffSuccess'));
            this.estimateLineItemService.reloadItems();
            return of(GraphicalTakeoffActions.updateAnnotationGroupSuccess());
          }),
          catchError((err) => {
            this.toastService.error(this.translocoService.translate('graphicalTakeoff.takeoff.failedTakeoff'));
            return of(GraphicalTakeoffActions.updateAnnotationGroupFailure({ message: err }));
          })
        );
      })
    )
  );

  deleteTakeoff$ = createEffect(() =>
    this.actions$.pipe(
      ofType(GraphicalTakeoffActions.deleteTakeoff),
      switchMap((action) => {
        const isEstimateItemDeleted$ = this.estimateTakeoffFacade.isLineItemDeleted$;
        const isEstimateItemError$ = this.estimateTakeoffFacade.isLineItemError$;
        const isAnnotationGroupDeleted$ = this.annotationsFacade.isAnnotationGroupDeleted$;
        const isAnnotationGroupError$ = this.annotationsFacade.isAnnotationGroupError$;

        this.estimateTakeoffFacade.deleteLineItem(action.estimateLineItemId);

        const estimateLineItemErrorOrSuccess$ = combineLatest([isEstimateItemError$, isEstimateItemDeleted$]).pipe(
          filter(([error, success]) => error || success),
          take(1),
          map(([error, success]) => {
            if (error) {
              this.toastService.error(this.translocoService.translate('estimateTakeoff.deleteItem.failureDelete'));
              throw new Error('Estimate line item deletion failed');
            } else {
              this.annotationsFacade.deleteAnnotationGroupByEstimateLineItemId(action.estimateLineItemId);
              return true;
            }
          })
        );

        const annotationGroupErrorOrSuccess$ = combineLatest([isAnnotationGroupError$, isAnnotationGroupDeleted$]).pipe(
          filter(([error, success]) => error || success),
          take(1),
          tap(([error, success]) => {
            if (error) {
              this.toastService.error(this.translocoService.translate('estimateTakeoff.deleteItem.failureDelete'));
              throw new Error('Annotation deletion failed');
            } else {
              return true;
            }
          })
        );

        //wait for isEstimateItemQuantityDeleted to complete, then isAnnotationGroupDeleted to complete and then emit the final value from the last observable i.e 'true'.
        return forkJoin([concat(estimateLineItemErrorOrSuccess$, annotationGroupErrorOrSuccess$)]).pipe(
          switchMap((success) => {
            if (action.itemDescription) {
              const itemDescription = action.itemDescription;
              this.toastService.success(
                this.translocoService.translate('estimateTakeoff.deleteItem.successDelete', { itemDescription }),
                'success'
              );
            } else {
              this.toastService.success(
                this.translocoService.translate('estimateTakeoff.deleteItem.successDeleteGeneric'),
                'success'
              );
            }

            return of(GraphicalTakeoffActions.deleteTakeoffSuccess({ estimateLineItemId: action.estimateLineItemId }));
          }),
          catchError((error) => {
            return of(GraphicalTakeoffActions.deleteTakeoffFailure({ message: '' }));
          })
        );
      })
    )
  );

  deleteTakeoffSuccess$ = createEffect(() =>
    this.actions$.pipe(
      ofType(GraphicalTakeoffActions.deleteTakeoffSuccess),
      switchMap((action) => {
        const command = this.toolsService.buildDeleteTakeoffCommand(action.estimateLineItemId);
        this.annotationsFacade.setActiveCanvasCommand(command);
        // this.takeoffFacade.addCanvasCommand(command);
        return of(GraphicalTakeoffActions.deleteTakeoffCommandSent());
      })
    )
  );
}
