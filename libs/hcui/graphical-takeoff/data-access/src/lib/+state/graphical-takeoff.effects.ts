import cloneDeep from 'lodash/cloneDeep';
import { Injectable } from '@angular/core';
import { createEffect, Actions, ofType } from '@ngrx/effects';

import * as GraphicalTakeoffActions from './graphical-takeoff.actions';

import { EstimateLineItemService, EstimateTakeoffFacade } from '@hcworkspace/hcui/estimate-takeoff/data-access';
import { AnnotationsFacade, AnnotationsService } from '@hcworkspace/shared/annotations/data-access';

import { concatMap, map, mapTo, retry, switchMap, take, withLatestFrom } from 'rxjs/operators';
import { catchError, filter, tap } from 'node_modules/rxjs/operators';
import { ToastService } from '@hcworkspace/shared/legacy/utils-common';
import { TranslocoService } from '@ngneat/transloco';
import { combineLatest, concat, forkJoin, of, race, throwError } from 'rxjs';
import { ToolsService } from '@hcworkspace/shared/canvas-framework/feature';
import { StateService } from '../application-services/state.service';
import { AutomaticFittingsSolverService } from '@hcworkspace/hcui/automatic-fittings/data-access';
import { AnnotationGroup } from '@hcworkspace/shared/annotations/model';

@Injectable()
export class GraphicalTakeoffEffects {
  enableDetachedWindow: boolean;
  constructor(
    private actions$: Actions,
    private estimateTakeoffFacade: EstimateTakeoffFacade,
    private annotationsFacade: AnnotationsFacade,
    private annotationsService: AnnotationsService,
    private estimateLineItemService: EstimateLineItemService,
    private toastService: ToastService,
    private translocoService: TranslocoService,
    private toolsService: ToolsService,
    private stateService: StateService,
    private automaticFittingsSolverService: AutomaticFittingsSolverService,
  ) {  
    this.stateService.enableDetachedWindows$.pipe(take(1)).subscribe(enableDetachedWindow => {
      this.enableDetachedWindow = enableDetachedWindow;
    });
  }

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
          withLatestFrom(this.stateService.userId$, this.stateService.userName$),
          switchMap(([item, userId, userName]) => {
         
            if (item?.annotations.length > 0) {
              // adding user info here because unlike updateAnnotationGroup$, this does not go through annotations facade and effects
              if (!item.user) {
                item.user = {
                  id: userId,
                  name: userName,
                };
              }
              return this.annotationsService.saveAnnotationGroup(item).pipe(
                map(() => this.annotationsFacade.persistAnnotation(item)),
                mapTo(true)
              );
            } else {
              return of(true);
            }
          }),
          tap(() => {
            if (this.enableDetachedWindow) {
              this.stateService.notifyActiveAnnotationsUpdated();
            }
          }),
          catchError((error) => {
            this.toastService.error(this.translocoService.translate('graphicalTakeoff.takeoff.saveAnnotationsFailed'));
            return throwError(error);
          })
        );

        const result = lineItemCreated$.pipe(
          concatMap((isLineItemCreateSuccess) =>
            isLineItemCreateSuccess ? saveAnnotation$ : throwError('line item creation failed')
          ),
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

  updateLineItemsForScaleChange$ = createEffect(() =>
    this.actions$.pipe(
      ofType(GraphicalTakeoffActions.updateScale),
      concatMap((action) => {
        const drawingId = action.drawingId;
        const scaleMultiplierRatio = action.scaleMultiplierRatio;
        const inputs$ = of({ drawingId, scaleMultiplierRatio });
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

        return updateEstimateLineItem$.pipe(
          map((_) => {
            return GraphicalTakeoffActions.updateScaleSuccess({ drawingId: action.drawingId });
          }),
          catchError((_) => {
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
        return of(GraphicalTakeoffActions.auditTrailRefreshed());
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
              // not adding user info here because unlike saveAnnotations$, this goes through annotations facade and effects (user info added there)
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

  updateLineItemAnnotationGroup$ = createEffect(() =>
  this.actions$.pipe(
    ofType(GraphicalTakeoffActions.updateLineItemAnnotationGroup),
    switchMap((action) => {
      const { isLineItemQuantitiesUpdated$, isLineItemError$ } = this.estimateTakeoffFacade;
      const { isAnnotationGroupUpdated$, isAnnotationGroupError$ } = this.annotationsFacade;

      this.estimateTakeoffFacade.updateLineItemQuantities(action.annotationGroup.estimateLineItemId, action.count, action.length);

      const estimateLineItemErrorOrSuccess$ = combineLatest([isLineItemError$, isLineItemQuantitiesUpdated$]).pipe(
        filter(([error, success]) => error || success),
        take(1),
        map(([error, success]) => {
          if (error) {
            throw new Error('Estimate line item update failed');
          } else {
            // not adding user info here because unlike saveAnnotations$, this goes through annotations facade and effects (user info added there)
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
          tap(() => {
            if (this.enableDetachedWindow) {
              this.stateService.notifyActiveAnnotationsUpdated();
            }
          }),
          catchError((error) => {
            return of(GraphicalTakeoffActions.deleteTakeoffFailure({ message: '' }));
          })
        );
      })
    )
  );

  deleteLineItemsByAnnotationGroup$ = createEffect(() =>
    this.actions$.pipe(
      ofType(GraphicalTakeoffActions.deleteLineItemsByAnnotationGroup),
      withLatestFrom(this.stateService.featureDevAutomaticFittings$),
      filter(([_, isDevAutomaticFittings]) => isDevAutomaticFittings === true),
      tap(([action, _]) => {
        this.estimateTakeoffFacade.deleteLineItemsByAnnotationGroup(action.itemIds, action.fittingId);
      })
    ), { dispatch: false }
  );

  deleteLineItemsByAnnotations$ = createEffect(() =>
    this.actions$.pipe(
      ofType(GraphicalTakeoffActions.deleteLineItemsByAnnotations),
      withLatestFrom(this.stateService.featureDevAutomaticFittings$),
      filter(([_, isDevAutomaticFittings]) => isDevAutomaticFittings === true),
      tap(([action, _]) => {
        this.estimateTakeoffFacade.deleteLineItemsByAnnotations(action.itemIds, action.annotationDetails);
      })
    ), { dispatch: false }
  );

  deleteTakeoffSuccess$ = createEffect(() =>
    this.actions$.pipe(
      ofType(GraphicalTakeoffActions.deleteTakeoffSuccess),
      switchMap((action) => {
        const command = this.toolsService.buildHideTakeoffsOnCanvasCommand([action.estimateLineItemId]);
        this.annotationsFacade.setActiveCanvasCommand(command);
        // this.takeoffFacade.addCanvasCommand(command);
        return of(GraphicalTakeoffActions.deleteTakeoffCommandSent());
      })
    )
  );

  generateAutomaticFittings$ = createEffect(() =>
    this.actions$.pipe(
      ofType(GraphicalTakeoffActions.generateAutomaticFittings),
      withLatestFrom(this.annotationsFacade.currentAnnotation$),
      switchMap(([action, currentAnnotation]) =>
        this.automaticFittingsSolverService.generateAutomaticFittings(currentAnnotation, action.estimateLineItem).pipe(
          map((automaticFittings) => {

            const currentAnnotationCopy: AnnotationGroup = cloneDeep(currentAnnotation);
            automaticFittings.forEach(eli => {
              const annotationToBeMapped = currentAnnotationCopy.annotations.find(annotation => annotation.id === eli.annotationId);
              if(annotationToBeMapped) {
                annotationToBeMapped.takeoffId = eli.id;
              }
            });

            this.annotationsFacade.updateCurrentAnnotationGroup(currentAnnotationCopy);

            return GraphicalTakeoffActions.generateAutomaticFittingsSuccess({
              estimateLineItem: action.estimateLineItem,
              automaticFittings: automaticFittings,
            });
          }),
          catchError((error) => {
            this.toastService.error(this.translocoService.translate('estimateTakeoff.insertItem.failedInsert'));
            return of(GraphicalTakeoffActions.generateAutomaticFittingsFailure({ error: error }));
          })
        )
      )
    )
  );
}
