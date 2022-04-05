import { Injectable } from "@angular/core";
import { AnnotationsService } from "@hcworkspace/shared/annotations/data-access";
import { AnnotationGroup } from "@hcworkspace/shared/annotations/model";
import { Drawing, DrawingsService } from "@hcworkspace/shared/drawings/data-access";
import { ComponentStore } from '@ngrx/component-store'
import { EMPTY, Observable } from "rxjs";
import { catchError, switchMap, tap } from "rxjs/operators";
import { ToastService } from '@hcworkspace/utils-common';

export interface DrawingViewerState {
  annotations: AnnotationGroup[];
  drawingsList: Drawing[];
}
@Injectable()
export class DrawingViewerStore extends ComponentStore<DrawingViewerState> {
  constructor(private annotationsService: AnnotationsService, private drawingService: DrawingsService, private toastService: ToastService) {
    super({ annotations: [], drawingsList: [] });
  }
  readonly annotations$: Observable<AnnotationGroup[]> = this.select(state => state.annotations);
  readonly drawingsList$: Observable<Drawing[]> = this.select(state => state.drawingsList);

  selectedDrawing(selectedDrawingId: string) {
    return this.select((state) => state.drawingsList.find(m => m.id === selectedDrawingId));
  }

  readonly loadAnnoationsForDrawing = this.effect((drawingId$: Observable<string>) => {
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

  readonly loadDrawingsForEstimate = this.effect((estimateId$: Observable<string>) => {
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

  readonly updateAnnotations = this.updater((state, annotations: AnnotationGroup[]) => ({
    ...state, annotations
  }));

  readonly updateDrawings = this.updater((state, drawingsList: Drawing[]) => ({
    ...state, drawingsList
  }));
}

