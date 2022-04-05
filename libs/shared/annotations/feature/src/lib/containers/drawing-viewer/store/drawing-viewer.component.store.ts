import { Injectable } from "@angular/core";
import { AnnotationsService } from "@hcworkspace/shared/annotations/data-access";
import { AnnotationGroup } from "@hcworkspace/shared/annotations/model";
import { DrawingsService } from "@hcworkspace/shared/drawings/data-access";
import { ComponentStore } from '@ngrx/component-store'
import { EMPTY, Observable } from "rxjs";
import { catchError, switchMap, tap } from "rxjs/operators";
import { ToastService } from '@hcworkspace/utils-common';
import { Drawing } from "@hcworkspace/shared/drawings/model";

export interface DrawingViewerState {
  annotations: AnnotationGroup[];
  drawingsList: Drawing[];
}
@Injectable()
export class DrawingViewerStore extends ComponentStore<DrawingViewerState> {
  constructor(private annotationsService: AnnotationsService, private drawingService: DrawingsService, private toastService: ToastService) {
    super({ annotations: [], drawingsList: [] });
  }
  annotations$: Observable<AnnotationGroup[]> = this.select(state => state.annotations);
  drawingsList$: Observable<Drawing[]> = this.select(state => state.drawingsList);

  getSelectedDrawing(getSelectedDrawing: string) {
    return this.select((state) => state.drawingsList.find(m => m.id === getSelectedDrawing));
  }

  loadAnnotationsForDrawing = this.effect((drawingId$: Observable<string>) => {
    return drawingId$.pipe(
      switchMap((id) => this.annotationsService.loadAnnotationsForDrawing(id).pipe(
        tap({
          next: (annotations: AnnotationGroup[]) => this.updateAnnotations(annotations),
          error: (e) => {
            this.toastService.error(e);
          }
        }),
        catchError(() => EMPTY),
      )),
    );
  });

  loadDrawingsForEstimate = this.effect((estimateId$: Observable<string>) => {
    return estimateId$.pipe(
      switchMap((id) => this.drawingService.getDrawingsForEstimate(id).pipe(
        tap({
          next: (drawingsList: Drawing[]) => this.updateDrawings(drawingsList),
          error: (e) => {
            this.toastService.error(e);
          }
        }),
        catchError(() => EMPTY),
      )),
    );
  });

  updateAnnotations = this.updater((state, annotations: AnnotationGroup[]) => ({
    ...state, annotations
  }));

  updateDrawings = this.updater((state, drawingsList: Drawing[]) => ({
    ...state, drawingsList
  }));
}

