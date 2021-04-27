import { Injectable } from '@angular/core';
import { createEffect, Actions, ofType } from '@ngrx/effects';
import { fetch } from '@nrwl/angular';

import * as fromGraphicalTakeoff from './graphical-takeoff.reducer';
import * as GraphicalTakeoffActions from './graphical-takeoff.actions';

import {
  EstimateLineItemService,
  EstimateTakeoffFacade,
  RequestOptions
} from '@hcworkspace/hcui/estimate-takeoff/data-access';
import { AnnotationGroup, AnnotationsFacade, AnnotationsService, Annotation } from '@hcworkspace/shared/annotations/data-access';

import { map, mapTo, retry, switchMap, take } from 'rxjs/operators';
import { combineLatest } from 'rxjs';
import { catchError, filter, tap } from 'node_modules/rxjs/operators';
import { ToastService } from '@hcworkspace/utils-common';
import { TranslocoService } from '@ngneat/transloco';
import { concat, forkJoin, of, throwError } from 'rxjs';
import { TakeoffFacade } from '@hcworkspace/hcui/takeoff/data-access';
import { ToolsService } from '@hcworkspace/canvas';

@Injectable()
export class GraphicalTakeoffEffects {


  constructor(private actions$: Actions,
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
        const { isEstimateItemError$, isEstimateItemCreated$ } = this.estimateTakeoffFacade;

        const errorOrSuccess$ = combineLatest([isEstimateItemError$, isEstimateItemCreated$]).pipe(take(1));

        const saveAnnotation$ = this.annotationsFacade.currentAnnotation$.pipe(
          take(1),
          filter(currentAnnotation => currentAnnotation.annotations.length > 0),
          switchMap( item => this.annotationsService.saveAnnotationGroup(item).pipe(
            tap(x => this.annotationsFacade.persistAnnotation(item)),
            mapTo(true),
          )),
          catchError((error) => {
            this.toastService.error(this.translocoService.translate('graphicalTakeoff.takeoff.saveAnnotationsFailed'));
            return throwError(error);
          })
        );
      

        //wait for isItemCreated to complete, then saveAnnotations to complete and then emit the final value from the last observable i.e 'true'.
        return forkJoin([concat(errorOrSuccess$, saveAnnotation$)]).pipe(
          switchMap((val, index) => {
            return of(GraphicalTakeoffActions.saveAnnotationsSuccess({data: val}))
          }),
          catchError(x => {
            this.toastService.error(this.translocoService.translate('graphicalTakeoff.takeoff.failedTakeoff'));
            return of(GraphicalTakeoffActions.saveAnnotationsFailure({ error: null }));
          })
        );
      })
    )
  );


  updateAnnotationsAndItemsForScaleChange$ = createEffect(() =>
    this.actions$.pipe(
      ofType(GraphicalTakeoffActions.updateScale),
      switchMap((action) => {
        const drawingId = action.drawingId
        const scaleMultiplierRatio = action.scaleMultiplierRatio;
        const inputs$ = of({ drawingId, scaleMultiplierRatio });

        const updateAnnotation$ = inputs$.pipe(
          take(1),
          switchMap(({ drawingId, scaleMultiplierRatio }) => this.annotationsService.updateAnnotationsOnScaleChange(drawingId, scaleMultiplierRatio).pipe(
            catchError(error => {
              this.toastService.error(this.translocoService.translate('graphicalTakeoff.takeoff.failedScaleChangeLengthUpdateOnAnnotations'));
              return throwError(error)
            }))),
          retry(3)
        );

        const updateEstimateLineItem$ = inputs$.pipe(
          take(1),
          switchMap(({ drawingId, scaleMultiplierRatio }) => this.estimateLineItemService.updateEstimateItemsOnScaleChange(drawingId, scaleMultiplierRatio).pipe(
            catchError(error => {
              this.toastService.error(this.translocoService.translate('graphicalTakeoff.takeoff.failedScaleChangeQuantityUpdateOnEstimateItems'));
              return throwError(error)
            }))),
          retry(3),
        );

        return forkJoin([concat(updateAnnotation$, updateEstimateLineItem$)]).pipe(
          switchMap((val, index) => {
            return of(GraphicalTakeoffActions.updateScaleSuccess({ drawingId: action.drawingId}))
          }),
          catchError(x => {
            this.toastService.error(this.translocoService.translate('graphicalTakeoff.takeoff.failedTakeoff'));
            return of(GraphicalTakeoffActions.updateScaleFailure({message: null}));
          }));
      })
    )
  );

  updateScaleSuccess$ = createEffect(() => 
    this.actions$.pipe(
      ofType(GraphicalTakeoffActions.updateScaleSuccess),
      switchMap((action) => {
        this.annotationsFacade.loadAnnotationsForDrawing(action.drawingId);
        this.estimateLineItemService.reloadItems();
        return of(GraphicalTakeoffActions.auditTrailAndAnnotationsRefreshed())
      })
    )
  );


  updateAnnotationGroup$ = createEffect(() => 
    this.actions$.pipe(
      ofType(GraphicalTakeoffActions.updateAnnotationGroup),
      switchMap((action) => {
        const { isEstimateItemQuantityUpdated$, isEstimateItemError$ } = this.estimateTakeoffFacade;
        const { isAnnotationGroupUpdated$, isAnnotationGroupError$ } = this.annotationsFacade;

        this.estimateTakeoffFacade.updateEstimateLineItemQuantity(action.annotationGroup.estimateLineItemId, action.quantity);

        const estimateLineItemErrorOrSuccess$ = combineLatest([isEstimateItemError$, isEstimateItemQuantityUpdated$]).pipe(
          filter(([error, success]) => error || success),
          take(1),
          map(([error, success])=> {
            if (error) {
              throw new Error('Estimate line item update failed');
            }
            if (success) {
              this.annotationsFacade.updateAnnotationGroup(action.annotationGroup);
              return true;
            }
          })
        );

        const annotationGroupErrorOrSuccess$ = combineLatest([isAnnotationGroupError$, isAnnotationGroupUpdated$]).pipe(
          filter(([error, success]) => error || success),
          take(1),
          tap(([error, success])=> {
            if (error) {
              throw new Error('Annotation update failed');
            }
            if (success) {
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
          return of(GraphicalTakeoffActions.updateAnnotationGroupFailure({message: err}));
        }));
      })
    )
  );

  deleteTakeoff$ = createEffect(() => 
    this.actions$.pipe(
      ofType(GraphicalTakeoffActions.deleteTakeoff),
      switchMap((action) => {
      const { isEstimateItemDeleted$, isEstimateItemError$ } = this.estimateTakeoffFacade;
      const { isAnnotationGroupDeleted$, isAnnotationGroupError$ } = this.annotationsFacade;

      this.estimateTakeoffFacade.deleteEstimateLineItem(action.estimateLineItemId);

      const estimateLineItemErrorOrSuccess$ = combineLatest([isEstimateItemError$, isEstimateItemDeleted$]).pipe(
        filter(([error, success]) => error || success),
        take(1),
        map(([error, success])=> {
          if (error) {
            this.toastService.error(this.translocoService.translate('estimateTakeoff.deleteItem.failureDelete'))
            throw new Error('Estimate line item deletion failed');
          }
          else if (success) {
            this.annotationsFacade.deleteAnnotationGroupByEstimateLineItemId(action.estimateLineItemId);
            return true;
          }
        })
      );

      const annotationGroupErrorOrSuccess$ = combineLatest([isAnnotationGroupError$, isAnnotationGroupDeleted$]).pipe(
        filter(([error, success]) => error || success),
        take(1),
        tap(([error, success])=> {
          if (error) {
            this.toastService.error(this.translocoService.translate('estimateTakeoff.deleteItem.failureDelete'))
            throw new Error('Annotation deletion failed');
          }
          else if (success) {
            return true;
          }
        })
      );

      //wait for isEstimateItemQuantityDeleted to complete, then isAnnotationGroupDeleted to complete and then emit the final value from the last observable i.e 'true'.
      return forkJoin([concat(estimateLineItemErrorOrSuccess$, annotationGroupErrorOrSuccess$)]).pipe(
        switchMap((success) => {
          if(success) {
            if (action.itemDescription) {
              const description = action.itemDescription;
              this.toastService.success(this.translocoService.translate('estimateTakeoff.deleteItem.successDelete', { description }), 'success');
            }
            else {
              this.toastService.success(this.translocoService.translate('estimateTakeoff.deleteItem.successDeleteGeneric'), 'success');
            }
            this.estimateLineItemService.reloadItems();
            return of(GraphicalTakeoffActions.deleteTakeoffSuccess({ estimateLineItemId: action.estimateLineItemId }));
          }
          else {
            return of(GraphicalTakeoffActions.deleteTakeoffFailure({ message: "" }));
          }
        }),
        catchError(error => {
          return of(GraphicalTakeoffActions.deleteTakeoffFailure({ message: "" }));
        }));
      })
    )
  );

  deleteTakeoffSuccess$ = createEffect(() => 
    this.actions$.pipe(
      ofType(GraphicalTakeoffActions.deleteTakeoffSuccess),
      switchMap((action) => {
        const command = this.toolsService.buildDeleteTakeoffCommand(action.estimateLineItemId);
        this.takeoffFacade.addCanvasCommand(command);
        return of(GraphicalTakeoffActions.deleteTakeoffCommandSent())
      })
    )
  );

}
