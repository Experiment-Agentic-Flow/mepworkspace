import { Injectable } from '@angular/core';
import { AnnotationsService } from '@hcworkspace/shared/annotations/data-access';
import { AnnotationGroup } from '@hcworkspace/shared/annotations/model';
import { ComponentStore } from '@ngrx/component-store';
import { EMPTY, Observable } from 'rxjs';
import { catchError, switchMap, tap } from 'rxjs/operators';
import { ToastService } from '@hcworkspace/shared/legacy/utils-common';
import { Drawing } from '@hcworkspace/shared/drawings/model';
import { StateService } from '../../../application-services/state.service';

export interface DrawingViewerState {
  annotations: AnnotationGroup[];
  drawingsList: Drawing[];
  selectedDrawingId: string;
}
@Injectable()
export class DrawingViewerStore extends ComponentStore<DrawingViewerState> {
  constructor(
    private annotationsService: AnnotationsService,
    private stateService: StateService,
    private toastService: ToastService
  ) {
    super({ annotations: [], drawingsList: [], selectedDrawingId: '' });
  }
  annotations$: Observable<AnnotationGroup[]> = this.select((state) => state.annotations);
  drawingsList$: Observable<Drawing[]> = this.select((state) => state.drawingsList);
  selectedDrawingId$: Observable<string> = this.select((state) => state.selectedDrawingId);
  selectedDrawing$: Observable<Drawing> = this.select((state) =>
    state.drawingsList.find((m) => m.id === state.selectedDrawingId)
  );

  loadAnnotationsForDrawing = this.effect((drawingId$: Observable<string>) => {
    return drawingId$.pipe(
      switchMap((id) =>
        this.annotationsService.loadAnnotationsForDrawing(id).pipe(
          tap({
            next: (annotations: AnnotationGroup[]) => this.updateAnnotations(annotations),
            error: (e) => {
              this.toastService.error(e);
            },
          }),
          catchError(() => EMPTY)
        )
      )
    );
  });

  loadDrawingsForEstimate = this.effect((estimateId$: Observable<string>) => {
    return estimateId$.pipe(
      switchMap((id) =>
        this.stateService.getDrawingsForEstimate(id).pipe(
          tap({
            next: (drawingsList: Drawing[]) => this.updateDrawings(drawingsList),
            error: (e) => {
              this.toastService.error(e);
            },
          }),
          catchError(() => EMPTY)
        )
      )
    );
  });

  updateAnnotations = this.updater((state, annotations: AnnotationGroup[]) => ({
    ...state,
    annotations,
  }));

  updateSelectedDrawing = this.updater((state, drawingId: string) => ({
    ...state,
    selectedDrawingId: drawingId,
  }));

  updateDrawings = this.updater((state, drawingsList: Drawing[]) => ({
    ...state,
    drawingsList,
  }));
}
