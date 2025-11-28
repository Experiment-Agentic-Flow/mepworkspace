import { effect, Injectable } from '@angular/core';
import { AnnotationsApi } from '@hcworkspace/shared/estimating/annotations/api';
import * as AnnotationsActions from '@hcworkspace/shared/estimating/annotations/data-access';
import { AnnotationGroup } from '@hcworkspace/shared/estimating/annotations/model';
import { AnnotationSerializer } from '@hcworkspace/shared/estimating/annotations/util';
import { DrawingsApi } from '@hcworkspace/shared/estimating/drawings/api';
import { SharedGraphicalTakeoffSettingsApi } from '@hcworkspace/shared/estimating/graphical-takeoff-settings-api';
import { verticalLength } from '@hcworkspace/shared/estimating/graphical-takeoff-settings-model';
import { ExportService } from '@hcworkspace/shared/estimating/graphical-takeoff/data-access';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
import { TranslocoService } from '@jsverse/transloco';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import _ from 'lodash';
import { firstValueFrom, tap } from 'rxjs';
import { filter, map, take, throttleTime, withLatestFrom } from 'rxjs/operators';
import { SharedGraphicalTakeoffActions } from '../../+state/shared-graphical-takeoff.actions';
import { SharedGraphicalTakeoffFacade } from '../../+state/shared-graphical-takeoff.facade';
import { CanvasManager } from '../canvas-manager';
import { AnnotationClipboard } from '../clipboard/annotation.clipboard';
import AnnotationOutlineManager from '../core/annotation-outline.manager';
import { AnnotationSelectionManager } from '../core/annotation-selection.manager';
import Selector from '../core/selector';
import { DisconnectUtils } from '../core/utilities.disconnect';
import { PolarUtils } from '../core/utilities.polar';
import { UncountUtils } from '../core/utilities.uncount';
import { LegendProcessor } from '../legend/legend.processor';
import ActiveCanvas from './active-canvas';

@Injectable()
export class SharedGraphicalTakeoffFrameworkEffects {
  constructor(
    private readonly actions$: Actions,
    private readonly annotationClipboard: AnnotationClipboard,
    private readonly annotationOutlineManager: AnnotationOutlineManager,
    private readonly annotationsApi: AnnotationsApi,
    private readonly annotationSelectionManager: AnnotationSelectionManager,
    private readonly annotationSerializer: AnnotationSerializer,
    private readonly canvasManager: CanvasManager,
    private readonly drawingsApi: DrawingsApi,
    private readonly exportService: ExportService,
    private readonly legendProcessor: LegendProcessor,
    private readonly sharedGraphicalTakeoffFacade: SharedGraphicalTakeoffFacade,
    private readonly sharedGraphicalTakeoffSettingsApi: SharedGraphicalTakeoffSettingsApi,
    private readonly toastService: MepToastService,
    private readonly translocoService: TranslocoService
  ) {
    effect(() => {
      const drawing = this.sharedGraphicalTakeoffFacade.loadedDrawing();
      const annotations = this.sharedGraphicalTakeoffFacade.loadedAnnotations();
      this.legendProcessor.refreshLegend(drawing, annotations, ActiveCanvas.canvas);
    });
  }

  selectAnnotationsByTakeoffIds$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(SharedGraphicalTakeoffActions.selectAnnotationsByTakeoffIds),
        tap(async ({ takeoffIds, drawingId, isExternal }) => {
          if (takeoffIds?.length < 1) {
            return;
          }

          const annotationGroups = await firstValueFrom(this.annotationsApi.annotationGroups$);
          const takeoffs = annotationGroups.filter((group) => takeoffIds.includes(group.estimateLineItemId));

          if (takeoffs.length < 1) {
            // the takeoffIds are not found in the current drawing
            // this means that the takeoffIds are in another drawing

            if (drawingId) {
              this.drawingsApi.selectDrawing(drawingId);
              // wait for the drawing to be loaded
              // and then select the annotations by takeoffIds
              // when annotations are loaded on canvas
              this.sharedGraphicalTakeoffFacade.annotationsLoaded$
                .pipe(
                  take(2)
                  // first value is emitted when the drawing is changed and annotations are reset;
                  // second value is emitted when the annotations are loaded
                )
                .subscribe(() => {
                  this.annotationSelectionManager.selectAnnotationsByTakeoffIds(takeoffIds, isExternal);
                });
            }
          } else {
            this.annotationSelectionManager.selectAnnotationsByTakeoffIds(takeoffIds, isExternal);
          }
        })
      ),
    { dispatch: false }
  );

  selectAnnotationsByGroupIds$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(SharedGraphicalTakeoffActions.selectAnnotationsByGroupIds),
        map(({ groupIds, isExternal }) => {
          this.annotationSelectionManager.selectAnnotationsByGroupIds(groupIds, isExternal);
        })
      ),
    { dispatch: false }
  );

  selectAnnotationsByMeasurementIdsOnDrawing$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(SharedGraphicalTakeoffActions.selectAnnotationsByMeasurementIdsOnDrawing),
        map(({ measurementIds, drawingId, isExternal }) => {
          const loadedDrawing = this.sharedGraphicalTakeoffFacade.loadedDrawing();

          if (loadedDrawing.id === drawingId) {
            this.annotationSelectionManager.selectAnnotationsByMeasurementIds(measurementIds, isExternal);
          } else {
            this.drawingsApi.selectDrawing(drawingId);
            this.sharedGraphicalTakeoffFacade.annotationsLoaded$.pipe(take(2)).subscribe(() => {
              this.annotationSelectionManager.selectAnnotationsByMeasurementIds(measurementIds, isExternal);
            });
          }
        })
      ),
    { dispatch: false }
  );

  drawSearchResults$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(SharedGraphicalTakeoffActions.drawSearchResults),
        map(({ resultsToDraw }) => {
          this.canvasManager.drawSearchResults(resultsToDraw);
        })
      ),
    { dispatch: false }
  );

  getExistingCounts$ = createEffect(() =>
    this.actions$.pipe(
      ofType(SharedGraphicalTakeoffActions.getExistingCounts),
      map(({ countableAnnotations }) => {
        const counts = this.canvasManager.getExistingCounts(countableAnnotations);

        return SharedGraphicalTakeoffActions.successfullyCalculatedExistingCounts({ counts });
      })
    )
  );

  copy$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(SharedGraphicalTakeoffActions.copy),
        throttleTime(500),
        map(() => {
          this.annotationClipboard.copy();
        })
      ),
    { dispatch: false }
  );

  paste$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(SharedGraphicalTakeoffActions.paste),
        throttleTime(500),
        map(() => {
          this.annotationClipboard.paste();
        })
      ),
    { dispatch: false }
  );

  undoInRun$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(SharedGraphicalTakeoffActions.undoInRun),
        tap(() => {
          this.canvasManager.undoInRun();
        })
      ),
    { dispatch: false }
  );

  cancelRun$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(SharedGraphicalTakeoffActions.cancelRun),
        tap(({ isExternal }) => {
          this.canvasManager.cancelRun(isExternal);
        })
      ),
    { dispatch: false }
  );

  endRun$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(SharedGraphicalTakeoffActions.endRun),
        tap(() => {
          this.canvasManager.endRun(false);
        })
      ),
    { dispatch: false }
  );

  overrideUncountAnnotation$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(SharedGraphicalTakeoffActions.overrideUncountAnnotation),
        tap((_) => {
          UncountUtils.override = true;
        })
      ),
    { dispatch: false }
  );

  toggleUncountAnnotation$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(SharedGraphicalTakeoffActions.toggleUncountAnnotation),
        tap((_) => {
          UncountUtils.toggle = !UncountUtils.toggle;
        })
      ),
    { dispatch: false }
  );

  overrideDisconnect$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(SharedGraphicalTakeoffActions.overrideDisconnect),
        tap((_) => {
          DisconnectUtils.override = true;
        })
      ),
    { dispatch: false }
  );

  toggleDisconnect$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(SharedGraphicalTakeoffActions.toggleDisconnect),
        tap((_) => {
          DisconnectUtils.toggle = !DisconnectUtils.toggle;
        })
      ),
    { dispatch: false }
  );

  toggleLegend$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(SharedGraphicalTakeoffActions.toggleLegend),
        tap(() => {
          const drawing = this.sharedGraphicalTakeoffFacade.loadedDrawing();
          const isLegendActive = this.legendProcessor.isLegendActive(drawing);
          this.legendProcessor.toggleLegend(
            !isLegendActive,
            drawing,
            this.sharedGraphicalTakeoffFacade.loadedAnnotations(),
            ActiveCanvas.canvas,
            ActiveCanvas.getBackgroundCanvasTopLeft
          );
        })
      ),
    { dispatch: false }
  );

  togglePolarOverride$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(SharedGraphicalTakeoffActions.togglePolarOverride),
        tap((_) => {
          PolarUtils.override = true;
        })
      ),
    { dispatch: false }
  );

  updateCurrentAdderOrElevationValue$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(AnnotationsActions.updateCurrentAdderOrElevationValue),
        withLatestFrom(
          this.sharedGraphicalTakeoffSettingsApi.canvasSettings$,
          this.sharedGraphicalTakeoffFacade.isInitializedCanvasManager$
        ),
        filter(([, , isInitializedCanvasManager]) => isInitializedCanvasManager),
        map(([{ currentAdderOrElevationValue }, canvasSettings]) => {
          const adderOrElevationMode = canvasSettings.verticalLength;

          if (adderOrElevationMode === verticalLength.elevation) {
            this.canvasManager.setElevation(currentAdderOrElevationValue);
          }
        })
      ),
    { dispatch: false }
  );

  zoomCanvasWithStep$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(SharedGraphicalTakeoffActions.zoomCanvasWithStep),
        tap(({ step }) => {
          ActiveCanvas.changeZoom(step);
        })
      ),
    { dispatch: false }
  );

  zoomToActualSize$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(SharedGraphicalTakeoffActions.zoomCanvasToActualSize),
        tap(() => {
          ActiveCanvas.setActualSize();
        })
      ),
    { dispatch: false }
  );

  zoomToFitViewport$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(SharedGraphicalTakeoffActions.zoomCanvasToFitViewport),
        tap(() => {
          ActiveCanvas.fitToViewport();
        })
      ),
    { dispatch: false }
  );

  nextDrawingViewport$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(SharedGraphicalTakeoffActions.nextDrawingViewport),
        tap(({ nextDrawingViewport }) => {
          this.canvasManager.setDrawingView(nextDrawingViewport);

          if (this.sharedGraphicalTakeoffFacade.loadedDrawingId() !== nextDrawingViewport.drawingId) {
            this.drawingsApi.selectDrawing(nextDrawingViewport.drawingId);
          }
        })
      ),
    { dispatch: false }
  );

  downloadActiveDrawing$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(SharedGraphicalTakeoffActions.downloadActiveDrawing),
        withLatestFrom(this.drawingsApi.selectedDrawing$),
        map(([action, activeDrawing]) => {
          const groupedAnnotationsByGroupId = _.groupBy(action.annotations, 'groupId');

          const groupedAnnotations = Object.keys(groupedAnnotationsByGroupId).map(
            (key) => this.annotationSerializer.group(groupedAnnotationsByGroupId[key]) as AnnotationGroup
          );
          this.exportService
            .exportDrawingWithAnnotations(activeDrawing.id, groupedAnnotations)
            .then(() => {
              this.toastService.success(this.translocoService.translate('drawings.drawingExportSuccess'));
            })
            .catch((err) => {
              this.toastService.error(this.translocoService.translate('drawings.drawingExportError'));
            });
        })
      ),
    { dispatch: false }
  );

  highlightMeasurementOnHover$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(SharedGraphicalTakeoffActions.highlightMeasurementOnHover),
        tap(({ measurementId }) => {
          const objects = Selector.getObjectsByMeasurementId(measurementId);
          if (objects.length > 0) {
            this.annotationOutlineManager.create([objects]);
          }
        })
      ),
    { dispatch: false }
  );

  clearMeasurementHighlight$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(SharedGraphicalTakeoffActions.clearMeasurementHighlight),
        tap(() => {
          this.annotationOutlineManager.clear();
        })
      ),
    { dispatch: false }
  );
}
