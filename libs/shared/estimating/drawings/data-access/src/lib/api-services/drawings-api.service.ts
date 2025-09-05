import { Injectable } from '@angular/core';
import { AnnotationsApi } from '@hcworkspace/shared/estimating/annotations/api';
import { Scale, ScaleType } from '@hcworkspace/shared/estimating/drawing-scales/model';
import { DrawingsApi } from '@hcworkspace/shared/estimating/drawings/api';
import {
  Drawing,
  DrawingOverlay,
  RenameDrawingContext,
  StatusType,
  TransformMatrix,
} from '@hcworkspace/shared/estimating/drawings/model';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';
import { Observable, Subject, switchMap } from 'rxjs';
import { DrawingsFacade } from '../+state/drawings.facade';
import { DrawingsService } from '../services/drawings.service';
import { TrimbleConversionPageReviewer } from '../services/trimble-conversion.page-reviewer';

/**
 * `DrawingsApiService`
 * Implements the DrawingsApi interface that provides access to drawings related state and operations
 *
 * IMPORTANT: This class is responsible for satisfying the DrawingsApi. It is not intended to be used directly.
 * Consumers should instead inject the DrawingsApi abstract type
 */
@Injectable({
  providedIn: 'root',
})
export class DrawingsApiService implements DrawingsApi {
  readonly allActiveDrawings$ = this.drawingsFacade.allActiveDrawings$;
  readonly allActiveDrawings = this.drawingsFacade.allActiveDrawings;
  readonly drawingOverlays$ = this.drawingsFacade.drawingOverlays$;
  readonly selectedDrawing$ = this.drawingsFacade.selectedDrawing$;
  readonly selectedDrawing = this.drawingsFacade.selectedDrawing;
  readonly activeDrawingScale$ = this.drawingsFacade.activeDrawingScale$;
  readonly allActiveAndInactiveDrawings$ = this.drawingsFacade.allActiveAndInactiveDrawings$;
  readonly renameContext$ = this.drawingsFacade.renameContext$;
  readonly isLoadDrawingsWithAnnotationsSuccess$ = this.drawingsFacade.isLoadDrawingsWithAnnotationsSuccess$;
  readonly drawingsRealigned$ = this.drawingsFacade.drawingsRealigned$;
  readonly isReviewingPages$ = this.trimbleConversionPageReviewer.reviewingPage$;
  readonly isChangeScaleInProgress$ = this.drawingsFacade.isScaleChangeInProgress$;
  readonly showSpinnerDuringScaleChange = this.drawingsFacade.showSpinnerDuringScaleChange;

  private scaleChangeRequestedSubject = new Subject<{
    changeScaleRequest: { scale: Scale; drawing: Drawing; scaleMultiplier: number };
  }>();
  readonly scaleChangeRequested$ = this.scaleChangeRequestedSubject.asObservable();

  constructor(
    private drawingsFacade: DrawingsFacade,
    private drawingsService: DrawingsService,
    private estimatesApi: EstimatesApi,
    private trimbleConversionPageReviewer: TrimbleConversionPageReviewer,
    private annotationsApi: AnnotationsApi
  ) {}

  setRenameDrawingContext(context: RenameDrawingContext): void {
    this.drawingsFacade.setRenameDrawingContext(context);
  }

  checkDrawingNameAndNumberExists(excludeId: string, drawingName: string, numberText: string): Observable<boolean> {
    return this.estimatesApi.selectedEstimateId$.pipe(
      switchMap((selectedEstimateId) => {
        return this.drawingsService.drawingNameAndNumberExists(selectedEstimateId, excludeId, drawingName, numberText);
      })
    );
  }

  getDrawingOverlays(estimateId: string) {
    this.drawingsFacade.getDrawingOverlays(estimateId);
  }

  deleteDrawingOverlay(drawingOverlayId: string) {
    this.drawingsFacade.deleteDrawingOverlay(drawingOverlayId);
  }

  realignDrawingOverlay(drawingOverlay: Partial<DrawingOverlay>) {
    this.drawingsFacade.realignDrawingOverlay(drawingOverlay);
  }

  updateDrawingOverlay(drawingOverlay: DrawingOverlay) {
    this.drawingsFacade.updateDrawingOverlay(drawingOverlay);
  }

  updateDrawingMatrix(drawingId: string, transformMatrix: TransformMatrix) {
    this.drawingsFacade.editDrawingMatrix(drawingId, transformMatrix);
  }

  getDrawingsWithAnnotations(estimateId: string) {
    this.drawingsFacade.getDrawingsWithAnnotations(estimateId);
  }

  loadAll(estimateId: string) {
    this.drawingsFacade.loadAll(estimateId);
  }

  setScaleOnDrawing(scale: Scale, activeDrawing: Drawing, scaleMultiplier: number): void {
    if (scale && activeDrawing) {
      this.drawingsFacade.editDrawingScale(activeDrawing.id, scale, activeDrawing.scaleId);

      const isUpdateAnnotationValid =
        scale?.scaleType !== ScaleType.NoScale &&
        activeDrawing?.scale?.scaleType !== ScaleType.NoScale &&
        scaleMultiplier !== 1 &&
        scaleMultiplier !== Infinity;

      if (isUpdateAnnotationValid) {
        this.annotationsApi.updateAnnotationsScale(activeDrawing.id, scaleMultiplier);
      }
    }
  }

  selectDrawing(drawingId: string) {
    this.drawingsFacade.selectDrawing(drawingId);
  }

  rotateSelectedDrawing(rotation: number): void {
    const drawing = this.drawingsFacade.selectedDrawing();
    const newRotation = (drawing.rotation + rotation) % 360;
    this.drawingsFacade.editDrawingRotation(drawing.id, newRotation, drawing.rotation);
  }

  saveCalibratedDrawingScale(calibratedScale: Scale) {
    this.drawingsFacade.saveCalibratedDrawingScale(calibratedScale);
  }

  saveDrawingOverlay(overlay: DrawingOverlay, onCopyAnnotations: boolean) {
    this.drawingsFacade.saveDrawingOverlay(overlay, onCopyAnnotations);
  }

  replaceDrawingOverlay(overlay: DrawingOverlay) {
    this.drawingsFacade.replaceDrawingOverlay(overlay);
  }

  editDrawingStatus(drawingId: string, newStatus: StatusType, oldStatus: StatusType) {
    this.drawingsFacade.editDrawingStatus(drawingId, newStatus, oldStatus);
  }

  refreshDrawings(estimateId: string) {
    this.drawingsFacade.refreshDrawings(estimateId);
  }

  selectNextDrawing(): void {
    this.drawingsFacade.nextDrawing();
  }

  selectPreviousDrawing(): void {
    this.drawingsFacade.previousDrawing();
  }

  selectNextSelectedDrawing(): void {
    this.drawingsFacade.selectNextSelectedDrawing();
  }

  selectPreviouslySelectedDrawing(): void {
    this.drawingsFacade.selectPreviouslySelectedDrawing();
  }

  scaleChange(scale: Scale, drawing: Drawing, scaleMultiplier: number) {
    this.drawingsFacade.scaleChange(scale, drawing, scaleMultiplier);
  }
}
