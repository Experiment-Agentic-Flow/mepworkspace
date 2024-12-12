import { Injectable, OnDestroy } from '@angular/core';
import * as LayersActions from '@hcworkspace/shared/estimating/annotation-layers/data-access';
import { LayersFacade } from '@hcworkspace/shared/estimating/annotation-layers/data-access';
import * as StylesActions from '@hcworkspace/shared/estimating/annotation-styles/data-access';
import * as AnnotationsActions from '@hcworkspace/shared/estimating/annotations/data-access';
import { AnnotationsFacade } from '@hcworkspace/shared/estimating/annotations/data-access';
import { MeasurementReportRequest } from '@hcworkspace/shared/estimating/annotations/model';
import { AutoRenameApi } from '@hcworkspace/shared/estimating/auto-rename/api';
import { AutocountFacade } from '@hcworkspace/shared/estimating/autocount/data-access';
import {
  DrawingsFacade,
  getDrawingsWithAnnotations,
  setDrawingHasAnnotations,
  setDrawingHasNoAnnotations,
} from '@hcworkspace/shared/estimating/drawings/data-access';
import { EstimatesFacade } from '@hcworkspace/shared/estimating/estimates/data-access';
import { SharedGraphicalTakeoffCommands } from '@hcworkspace/shared/estimating/graphical-takeoff/api';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
import { TranslocoService } from '@ngneat/transloco';
import { Actions, OnInitEffects, createEffect, ofType } from '@ngrx/effects';
import { Action, Store } from '@ngrx/store';
import { Observable, Subject, of, zip } from 'rxjs';
import { filter, map, skip, switchMap, take, takeUntil, withLatestFrom } from 'rxjs/operators';
import { CanvasManager } from '../framework/canvas-manager';
import { SharedGraphicalTakeoffActions } from './shared-graphical-takeoff.actions';
import { SharedGraphicalTakeoffFacade } from './shared-graphical-takeoff.facade';

@Injectable()
export class SharedGraphicalTakeoffEffects implements OnInitEffects, OnDestroy {
  private readonly unsubscribe$ = new Subject<void>();

  migrateCompanyStyles$ = createEffect(() =>
    this.actions$.pipe(
      ofType(StylesActions.loadJobStylesSuccess),
      filter((action) => action.payload.length == 0),
      map((action) => {
        return SharedGraphicalTakeoffActions.migrateCompanyStyles({ jobId: action.jobId, industry: action.industry });
      })
    )
  );

  copyCompanyStylesToJob$ = createEffect(() =>
    this.actions$.pipe(
      ofType(SharedGraphicalTakeoffActions.migrateCompanyStyles),
      map((action) => {
        return StylesActions.copyCompanyStylesToJob({
          jobId: action.jobId,
          industry: <any>action.industry,
        });
      })
    )
  );

  updateLayerStyles$ = createEffect(() =>
    this.actions$.pipe(
      ofType(StylesActions.copyCompanyStylesToJobSuccess),
      filter((action) => !!action.stylesMap),
      map((action) => {
        return LayersActions.bulkUpdateLayerNodesStyles({ stylesMap: action.stylesMap });
      })
    )
  );

  updateAnnotationStyles$ = createEffect(() =>
    this.actions$.pipe(
      ofType(StylesActions.copyCompanyStylesToJobSuccess),
      withLatestFrom(this.estimatesFacade.selectedEstimateId$),
      map(([action, jobId]) => {
        return AnnotationsActions.updateAnnotationStyles({ jobId: jobId, stylesMap: action.stylesMap });
      })
    )
  );

  migrateCompanyStylesSuccess$ = createEffect(() =>
    zip(
      this.actions$.pipe(ofType(LayersActions.bulkUpdateLayerNodesStylesSuccess)),
      this.actions$.pipe(ofType(AnnotationsActions.updateAnnotationStylesSuccess))
    ).pipe(switchMap(() => of(SharedGraphicalTakeoffActions.migrateCompanyStylesSuccess())))
  );

  migrateCompanyStylesFailure$ = createEffect(() =>
    this.actions$.pipe(
      ofType(
        StylesActions.copyCompanyStylesToJobFailure,
        LayersActions.bulkUpdateLayerNodesStylesFailure,
        AnnotationsActions.updateAnnotationStylesFailure
      ),
      map((_) => {
        const migrateCompanyStylesFailedMessage = this.translocoService.translate(
          'graphicalTakeoff.styles.companyStylesMigrationFailed'
        );
        this.toastService.error(migrateCompanyStylesFailedMessage);

        return SharedGraphicalTakeoffActions.migrateCompanyStylesFailure();
      })
    )
  );

  restoreAnnotationGroupInCanvas$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(
          SharedGraphicalTakeoffActions.restoreAnnotationGroupInCanvas,
          SharedGraphicalTakeoffCommands.restoreAnnotationGroupInCanvas
        ),
        withLatestFrom(this.annotationsFacade.annotationGroups$),
        map(([action, annotationGroups]) => {
          const group = annotationGroups.find((group) => group.id === action.groupId);

          this.canvasManager.restoreAnnotationGroup(group);
        })
      ),
    { dispatch: false }
  );

  deleteAnnotationGroupByIdError$ = createEffect(() =>
    this.actions$.pipe(
      ofType(AnnotationsActions.deleteAnnotationGroupByIdError),
      map((action) => {
        return SharedGraphicalTakeoffActions.restoreAnnotationGroupInCanvas({
          groupId: action.groupId,
        });
      })
    )
  );

  selectedAnnotationJobStyleChanged$ = createEffect(() =>
    this.actions$.pipe(
      ofType(StylesActions.createJobStyleSuccess),
      map((action) => {
        return AnnotationsActions.annotationJobStyleChanged(action.style.id);
      })
    )
  );

  annotationNoteTextChanged$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(AnnotationsActions.annotationNoteTextChanged),
        withLatestFrom(this.annotationsFacade.selectedAnnotationGroups$),
        map(([action, selectedAnnotationGroups]) => {
          if (!selectedAnnotationGroups?.length) {
            return;
          }
          const changes = selectedAnnotationGroups.map((selectedAnnotationGroup) => ({
            groupId: selectedAnnotationGroup?.id,
            text: action.text,
          }));
          this.canvasManager.updateObjectsNoteText(changes);
        })
      ),
    { dispatch: false }
  );

  updateAnnotationProperties$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(AnnotationsActions.updateAnnotationProperties),
        map((action) => {
          this.canvasManager.updateAnnotationProperties(action.payload);
        })
      ),
    { dispatch: false }
  );

  annotationWorkspaceLabelChanged$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(AnnotationsActions.annotationWorkspaceLabelChanged),
        withLatestFrom(this.annotationsFacade.selectedAnnotationGroups$),
        map(([action, selectedAnnotationGroups]) => {
          const changes = {
            groupId: selectedAnnotationGroups[0].id,
            label: action.label,
          };
          this.canvasManager.updateObjectLabel(changes);
        })
      ),
    { dispatch: false }
  );

  annotationWorkspaceDetailScaleChanged$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(AnnotationsActions.annotationWorkspaceDetailScaleChanged),
        withLatestFrom(this.annotationsFacade.selectedAnnotationGroups$),
        map(([action, selectedAnnotationGroups]) => {
          const changes = {
            groupId: selectedAnnotationGroups[0].id,
            detailScale: action.detailScale,
          };
          this.canvasManager.updateObjectDetailScale(changes);
        })
      ),
    { dispatch: false }
  );

  includeInCountChanged$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(AnnotationsActions.includeInCount),
        withLatestFrom(this.annotationsFacade.selectedAnnotationGroups$, this.annotationsFacade.selectedAnnotationId$),
        map(([action, selectedAnnotationGroups, selectedAnnotationId]) => {
          const changes = {
            groupId: selectedAnnotationGroups[0].id,
            id: selectedAnnotationId,
            counted: action.counted,
          };
          this.canvasManager.updateObjectCountById(changes);
        })
      ),
    { dispatch: false }
  );

  includeInLengthChanged$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(AnnotationsActions.includeInLength),
        withLatestFrom(this.annotationsFacade.selectedAnnotationGroups$, this.annotationsFacade.selectedAnnotationId$),
        map(([action, selectedAnnotationGroups, selectedAnnotationId]) => {
          const changes = {
            groupId: selectedAnnotationGroups[0].id,
            id: selectedAnnotationId,
            counted: action.counted,
          };
          this.canvasManager.updateObjectLengthById(changes);
        })
      ),
    { dispatch: false }
  );

  annotationLayerChanged$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(AnnotationsActions.annotationLayerChanged),
        withLatestFrom(this.annotationsFacade.selectedAnnotationGroups$),
        map(([action, selectedAnnotationGroups]) => {
          const annotation = selectedAnnotationGroups[0].annotations[0];
          const linkedView = annotation && 'linkedView' in annotation ? annotation.linkedView : undefined;

          const changes = {
            groupId: selectedAnnotationGroups[0].id,
            layerId: action.selectedLayerId,
            linkedView,
          };
          this.canvasManager.updateObjectLayer(changes);
        })
      ),
    { dispatch: false }
  );

  annotationAdderElevationValueChanged$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(AnnotationsActions.annotationAdderElevationValueChanged),
        withLatestFrom(this.annotationsFacade.selectedAnnotationGroups$, this.annotationsFacade.selectedAnnotationIds$),
        map(([action, selectedAnnotationGroups, selectedAnnotationIds]) => {
          const changes = {
            groupId: selectedAnnotationGroups[0].id,
            selectedAnnotationIds,
            adderOrElevation: action.adderOrElevation,
            adderElevationValue: action.value,
          };
          this.canvasManager.updateObjectAdderElevationValue(changes);
        })
      ),
    { dispatch: false }
  );

  measurementSummary$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(SharedGraphicalTakeoffActions.measurementSummary),
        withLatestFrom(
          this.layersFacade.layers$,
          this.drawingsFacade.allActiveDrawings$,
          this.estimatesFacade.selectedEstimateId$,
          this.estimatesFacade.selectedEstimate$
        ),
        map(([action, layers, allActiveDrawings, selectedEstimateId, selectedEstimate]) => {
          const measurementReportRequestObject: MeasurementReportRequest = this.buildMeasurementReportRequestObject(
            layers,
            allActiveDrawings,
            selectedEstimateId
          );
          this.annotationsFacade.getMeasurementReportData(measurementReportRequestObject, selectedEstimate.name);
        })
      ),
    { dispatch: false }
  );

  renameCurrentDrawing$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(SharedGraphicalTakeoffActions.renameCurrentDrawing),
        withLatestFrom(this.drawingsFacade.renameContext$),
        map(([_, renameContext]) => {
          this.autoRenameApi.cancelAutoRename();
          this.drawingsFacade.setRenameDrawingContext(renameContext === 'none' ? 'chooseManualOrAuto' : 'none');
          //this.drawingsFacade.renameDrawing(activeDrawing);
        })
      ),
    { dispatch: false }
  );

  constructor(
    private readonly actions$: Actions,
    private readonly annotationsFacade: AnnotationsFacade,
    private readonly autocountFacade: AutocountFacade,
    private readonly autoRenameApi: AutoRenameApi,
    private readonly canvasManager: CanvasManager,
    private readonly drawingsFacade: DrawingsFacade,
    private readonly estimatesFacade: EstimatesFacade,
    private readonly layersFacade: LayersFacade,
    private readonly sharedGraphicalTakeoffFacade: SharedGraphicalTakeoffFacade,
    private readonly toastService: MepToastService,
    private readonly translocoService: TranslocoService,
    private store: Store<any>,
  ) {}

  ngrxOnInitEffects(): Action {
    this.clearTakeoffInProgressOnTakeoffQtyChanged();
    this.drawResultsToReviewOnDrawing();
    this.updateDrawingHasAnnotationsOnAnnotationsSaved();
    this.updateDrawingHasAnnotationsOnAnnotationsDeleted();

    return SharedGraphicalTakeoffActions.init();
  }

  private clearTakeoffInProgressOnTakeoffQtyChanged() {
    this.sharedGraphicalTakeoffFacade.takeoffQtyOrLinkChanged$
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe(({ takeoffIds }) => {
        const takeoffId = this.sharedGraphicalTakeoffFacade.takeoffInProgress()?.takeoffId;
        // only clear takeoff in progress if it is the one being saved because
        // other takeoffs may be modified during linking with estimating
        if (takeoffIds.includes(takeoffId)) {
          this.sharedGraphicalTakeoffFacade.clearTakeoffInProgress();
        }
      });
  }

  private drawResultsToReviewOnDrawing() {
    this.autocountFacade.resultsToReviewOnDrawing$
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe((resultsToReviewOnDrawing) => {
        if (!this.sharedGraphicalTakeoffFacade.isInitializedCanvasManager()) {
          return;
        }

        this.canvasManager.removeReviewAnnotations();

        if (resultsToReviewOnDrawing) {
          this.canvasManager.drawReviewResults(resultsToReviewOnDrawing);
        }
      });
  }

  private updateDrawingHasAnnotationsOnAnnotationsSaved() {
    this.annotationsFacade.annotationsSaved$
      .pipe(
        takeUntil(this.unsubscribe$),
        skip(1),
        filter((saved) => Boolean(saved))
      )
      .subscribe((saved) => {
        if (!saved.drawingId) {
          // don't know exactly on which drawings the annotations were saved, so update all from server
          this.getDrawingsWithAnnotations();
        } else {
          this.isDrawingEmpty().subscribe((isEmpty) => {
            if (!isEmpty) {
              this.store.dispatch(setDrawingHasAnnotations({ drawingId: saved.drawingId }));
            }
          });
        }
      });
  }

  private updateDrawingHasAnnotationsOnAnnotationsDeleted() {
    this.annotationsFacade.annotationsDeleted$
      .pipe(
        takeUntil(this.unsubscribe$),
        skip(1),
        filter((deleted) => Boolean(deleted))
      )
      .subscribe((deleted) => {
        if (!deleted.drawingId) {
          // don't know exactly from which drawings the annotations were deleted, so update all from server
          this.getDrawingsWithAnnotations();
        } else {
          this.isDrawingEmpty().subscribe((isEmpty) => {
            if (isEmpty) {
              this.store.dispatch(setDrawingHasNoAnnotations({ drawingId: deleted.drawingId }));
            }
          });
        }
      });
  }

  private isDrawingEmpty(): Observable<boolean> {
    return this.annotationsFacade.annotationGroups$.pipe(
      take(1),
      map((annotationGroups) => {
        const isDrawingEmpty = !annotationGroups.some((g) => g.annotations?.some((a) => a.visible));
        return isDrawingEmpty;
      })
    );
  }

  private getDrawingsWithAnnotations() {
    this.drawingsFacade.allActiveDrawings$.pipe(take(1)).subscribe((drawings) => {
      const estimateId = drawings[0]?.estimateId;
      if (estimateId) {
        this.store.dispatch(getDrawingsWithAnnotations({ estimateId }));
      }
    });
  }

  private buildMeasurementReportRequestObject(layers, allActiveDrawings, selectedEstimateId) {
    let layersIdsNames = Object.assign({}, ...layers.map((x) => ({ [x.id]: x.nodeName })));
    let drawingsInfo = Object.assign(
      {},
      ...allActiveDrawings.map((x) => ({ [x.id]: { name: x.name, unitOfMeasure: x.scale?.drawingUoM?.name } }))
    );

    const measurementReportRequestObject: MeasurementReportRequest = {
      estimateId: selectedEstimateId,
      drawings: drawingsInfo,
      layers: layersIdsNames,
    };
    return measurementReportRequestObject;
  }

  ngOnDestroy(): void {
    this.unsubscribe$.next();
  }
}
